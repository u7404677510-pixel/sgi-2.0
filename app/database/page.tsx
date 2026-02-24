'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, FileText, Trash2, Eye, Calendar, User, X, MapPin, Phone, Mail, Wrench, Package, Handshake, Sparkles, TrendingUp, Pencil, Send, Loader2, Check, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDevisStore } from '@/stores/devisStore';
import { useArtisanStore } from '@/stores/artisanStore';
import { useConfigStore } from '@/stores/configStore';
import { GlassPanel, NeonText, HexButton } from '@/components/jarvis';
import { PDFPreview } from '@/components/cockpit';
import { generateAllPDFs } from '@/components/pdf';
import { Intervention, LigneFacturation, LINE_TYPE_LABELS, Artisan } from '@/types';
import { devisGlobalEmail, factureArtisanEmail, factureMaterielEmail, factureFraisEmail } from '@/lib/emailTemplates';

export default function DatabasePage() {
  const { interventions, deleteIntervention, loadDevis } = useDevisStore();
  const { getArtisanById } = useArtisanStore();
  const { joelConfig } = useConfigStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null);
  const [isPDFPreviewOpen, setIsPDFPreviewOpen] = useState(false);
  
  // Email sending states
  const [sendingDevis, setSendingDevis] = useState(false);
  const [sentDevis, setSentDevis] = useState(false);
  const [sendingFactureArtisan, setSendingFactureArtisan] = useState(false);
  const [sentFactureArtisan, setSentFactureArtisan] = useState(false);
  const [sendingFactures, setSendingFactures] = useState(false);
  const [sentFactures, setSentFactures] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateLong = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce devis ?')) {
      await deleteIntervention(id);
    }
  };

  const handleOpenDetail = (intervention: Intervention) => {
    setSelectedIntervention(intervention);
  };

  const handleCloseDetail = () => {
    setSelectedIntervention(null);
  };

  const handleGeneratePDF = () => {
    setIsPDFPreviewOpen(true);
  };

  const handleEdit = async (intervention: Intervention) => {
    await loadDevis(intervention.id);
    router.push('/cockpit');
  };

  // Reset email states when modal changes
  const handleOpenDetailWithReset = (intervention: Intervention) => {
    setSentDevis(false);
    setSentFactureArtisan(false);
    setSentFactures(false);
    setEmailError(null);
    setSelectedIntervention(intervention);
  };

  const sendEmail = async (to: string, subject: string, html: string, attachments: { filename: string; content: string; contentType: string }[]) => {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, html, attachments }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erreur lors de l\'envoi');
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Button 1: Send Devis Global to client
  const handleSendDevisGlobal = async (intervention: Intervention, artisan: Artisan) => {
    if (!intervention.client.email) {
      setEmailError('Email du client manquant. Modifiez le devis pour ajouter l\'email.');
      return;
    }
    setSendingDevis(true);
    setEmailError(null);
    try {
      const pdfs = await generateAllPDFs({ intervention, artisan, joelInfo: joelConfig });
      const devisPdf = pdfs.find(p => p.name.includes('Devis_Client'));
      if (!devisPdf) throw new Error('PDF Devis Global non généré');
      
      const base64Content = await blobToBase64(devisPdf.blob);
      const mainOeuvreTTC = intervention.lignes
        .filter(l => l.type === 'main_oeuvre')
        .reduce((sum, l) => sum + l.total_ttc, 0);
      const materielTTC = intervention.lignes
        .filter(l => l.type === 'materiel')
        .reduce((sum, l) => sum + l.total_ttc, 0);
      
      const html = devisGlobalEmail({
        clientNom: intervention.client.nom,
        numeroDevis: intervention.numero_devis,
        totalMainOeuvreTTC: mainOeuvreTTC,
        totalMaterielTTC: materielTTC,
        totalTTC: intervention.total_global_ttc,
        lienPaiement: intervention.lien_paiement || undefined,
      });
      
      await sendEmail(
        intervention.client.email,
        `Votre devis ${intervention.numero_devis} - SAS JOEL`,
        html,
        [{ filename: devisPdf.name, content: base64Content, contentType: 'application/pdf' }]
      );
      
      setSentDevis(true);
      setTimeout(() => setSentDevis(false), 5000);
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : 'Erreur lors de l\'envoi du devis');
    } finally {
      setSendingDevis(false);
    }
  };

  // Button 2: Send Facture Artisan (main d'œuvre) + Facture Matériel to client
  const handleSendFactureArtisan = async (intervention: Intervention, artisan: Artisan) => {
    if (!intervention.client.email) {
      setEmailError('Email du client manquant. Modifiez le devis pour ajouter l\'email.');
      return;
    }
    setSendingFactureArtisan(true);
    setEmailError(null);
    try {
      const pdfs = await generateAllPDFs({ intervention, artisan, joelInfo: joelConfig });
      const baseNumber = intervention.numero_devis.replace('DEV-', '');
      
      const attachments: { filename: string; content: string; contentType: string }[] = [];
      
      // Facture Artisan (main d'œuvre)
      const factureArt = pdfs.find(p => p.name.includes('Facture_Artisan'));
      if (factureArt) {
        const base64Art = await blobToBase64(factureArt.blob);
        attachments.push({ filename: factureArt.name, content: base64Art, contentType: 'application/pdf' });
      }
      
      // Facture Matériel
      const factureMat = pdfs.find(p => p.name.includes('Facture_Materiel'));
      if (factureMat) {
        const base64Mat = await blobToBase64(factureMat.blob);
        attachments.push({ filename: factureMat.name, content: base64Mat, contentType: 'application/pdf' });
      }
      
      if (attachments.length === 0) {
        throw new Error('Aucune facture générée (pas de lignes main d\'œuvre ni matériel ?)');
      }
      
      const mainOeuvreTTC = intervention.lignes
        .filter(l => l.type === 'main_oeuvre')
        .reduce((sum, l) => sum + l.total_ttc, 0);
      const materielTTC = intervention.lignes
        .filter(l => l.type === 'materiel')
        .reduce((sum, l) => sum + l.total_ttc, 0);
      
      const html = factureArtisanEmail({
        clientNom: intervention.client.nom,
        numeroFacture: `FAC-ART-${baseNumber}`,
        artisanNom: artisan.nom_societe,
        totalTTC: mainOeuvreTTC + materielTTC,
      });
      
      await sendEmail(
        intervention.client.email,
        `Factures intervention ${baseNumber} - ${artisan.nom_societe} / SAS JOEL`,
        html,
        attachments
      );
      
      setSentFactureArtisan(true);
      setTimeout(() => setSentFactureArtisan(false), 5000);
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : 'Erreur lors de l\'envoi des factures');
    } finally {
      setSendingFactureArtisan(false);
    }
  };

  // Button 3: Send Facture Commission (frais) to artisan only
  const handleSendFacturesMatFrais = async (intervention: Intervention, artisan: Artisan) => {
    if (!artisan.email) {
      setEmailError('Email de l\'artisan manquant. Ajoutez l\'email dans la fiche artisan.');
      return;
    }
    setSendingFactures(true);
    setEmailError(null);
    try {
      const pdfs = await generateAllPDFs({ intervention, artisan, joelInfo: joelConfig });
      const baseNumber = intervention.numero_devis.replace('DEV-', '');
      
      const factureFrais = pdfs.find(p => p.name.includes('Facture_Commission'));
      if (!factureFrais) {
        throw new Error('Aucune facture commission générée (commission à 0 ?)');
      }
      
      const base64Frais = await blobToBase64(factureFrais.blob);
      
      const htmlFrais = factureFraisEmail({
        artisanNom: artisan.nom_societe,
        numeroFacture: `FAC-COM-${baseNumber}`,
        commissionTTC: intervention.commission_ttc,
      });
      
      await sendEmail(
        artisan.email,
        `Facture commission FAC-COM-${baseNumber} - SAS JOEL`,
        htmlFrais,
        [{ filename: factureFrais.name, content: base64Frais, contentType: 'application/pdf' }]
      );
      
      setSentFactures(true);
      setTimeout(() => setSentFactures(false), 5000);
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : 'Erreur lors de l\'envoi de la facture commission');
    } finally {
      setSendingFactures(false);
    }
  };

  const getStatusConfig = (statut: string) => {
    switch (statut) {
      case 'brouillon': return { color: '#00FFFF', label: 'Brouillon' };
      case 'envoye': return { color: '#FF8C00', label: 'Envoyé' };
      case 'accepte': return { color: '#00FF88', label: 'Accepté' };
      case 'refuse': return { color: '#FF0040', label: 'Refusé' };
      default: return { color: '#00FFFF', label: statut };
    }
  };

  const getLineIcon = (type: string) => {
    switch (type) {
      case 'main_oeuvre': return Wrench;
      case 'materiel': return Package;
      case 'frais_relation': return Handshake;
      default: return FileText;
    }
  };

  const getLineColorHex = (type: string) => {
    switch (type) {
      case 'main_oeuvre': return '#FF8C00';
      case 'materiel': return '#00FFFF';
      case 'frais_relation': return '#A78BFA';
      default: return '#00FFFF';
    }
  };

  const selectedArtisan = selectedIntervention ? getArtisanById(selectedIntervention.artisan_id) : null;

  // Calculate stats
  const totalRevenue = interventions.reduce((sum, i) => sum + i.total_global_ttc, 0);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            className="w-16 h-16 rounded-full"
            style={{
              border: '2px solid rgba(0, 255, 255, 0.3)',
              borderTopColor: '#00FFFF',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
            Chargement...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-5">
          <motion.div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'rgba(0, 255, 136, 0.1)',
              border: '1px solid rgba(0, 255, 136, 0.25)',
              boxShadow: '0 0 30px rgba(0, 255, 136, 0.15)',
            }}
            whileHover={{ scale: 1.05 }}
          >
            <Database style={{ color: '#00FF88' }} size={28} />
          </motion.div>
          <div>
            <div className="flex items-center gap-3">
              <NeonText as="h1" className="text-2xl font-bold uppercase tracking-wider" color="green">
                Database
              </NeonText>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles size={16} style={{ color: 'rgba(0, 255, 136, 0.5)' }} />
              </motion.div>
            </div>
            <p style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
              Historique des interventions
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          <motion.div 
            className="flex items-center gap-4 px-5 py-3 rounded-xl"
            style={{
              backgroundColor: 'rgba(10, 10, 10, 0.8)',
              border: '1px solid rgba(0, 255, 255, 0.15)',
            }}
          >
            <div className="text-center">
              <p className="text-2xl font-display font-bold" style={{ color: '#00FF88' }}>
                {interventions.length}
              </p>
              <p className="text-[10px] uppercase" style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}>
                Devis
              </p>
            </div>
            <div style={{ width: '1px', height: '32px', backgroundColor: 'rgba(0, 255, 255, 0.15)' }} />
            <div className="text-center">
              <p className="text-lg font-mono" style={{ color: '#00FFFF' }}>
                {formatCurrency(totalRevenue)}
              </p>
              <p className="text-[10px] uppercase" style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}>
                Total TTC
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Content */}
      {interventions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-24"
        >
          <motion.div 
            className="w-28 h-28 rounded-2xl flex items-center justify-center mb-8"
            style={{
              backgroundColor: 'rgba(0, 255, 136, 0.05)',
              border: '1px solid rgba(0, 255, 136, 0.15)',
            }}
            animate={{ 
              boxShadow: [
                '0 0 20px rgba(0, 255, 136, 0.1)',
                '0 0 40px rgba(0, 255, 136, 0.2)',
                '0 0 20px rgba(0, 255, 136, 0.1)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Database style={{ color: 'rgba(0, 255, 136, 0.3)' }} size={48} />
          </motion.div>
          <h3 className="font-display text-xl mb-3" style={{ color: '#00FF88' }}>
            Aucun devis
          </h3>
          <p className="mb-8 text-center max-w-sm" style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '14px' }}>
            Créez votre premier devis dans le Cockpit pour commencer
          </p>
          <a href="/cockpit">
            <HexButton>Créer un devis</HexButton>
          </a>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {interventions
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .map((intervention, index) => {
              const artisan = getArtisanById(intervention.artisan_id);
              const statusConfig = getStatusConfig(intervention.statut);
              
              return (
                <motion.div
                  key={intervention.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <motion.div 
                    className="p-6 rounded-xl cursor-pointer transition-all"
                    style={{
                      backgroundColor: 'rgba(10, 10, 10, 0.8)',
                      border: '1px solid rgba(0, 255, 255, 0.12)',
                    }}
                    whileHover={{
                      borderColor: 'rgba(0, 255, 136, 0.4)',
                      boxShadow: '0 0 30px rgba(0, 255, 136, 0.1)',
                    }}
                    onClick={() => handleOpenDetailWithReset(intervention)}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left - Main Info */}
                      <div className="flex items-start gap-4">
                        <div 
                          className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: 'rgba(0, 255, 136, 0.08)',
                            border: '1px solid rgba(0, 255, 136, 0.2)',
                          }}
                        >
                          <FileText style={{ color: '#00FF88' }} size={22} />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-mono font-bold" style={{ color: '#00FFFF' }}>
                              {intervention.numero_devis}
                            </h3>
                            <span 
                              className="px-2.5 py-0.5 text-[10px] rounded-full uppercase"
                              style={{
                                backgroundColor: `${statusConfig.color}15`,
                                color: statusConfig.color,
                                border: `1px solid ${statusConfig.color}30`,
                                letterSpacing: '0.05em',
                              }}
                            >
                              {statusConfig.label}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                            <span className="flex items-center gap-1.5">
                              <User size={14} />
                              {intervention.client.nom}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Calendar size={14} />
                              {formatDate(intervention.date_creation)}
                            </span>
                            {artisan && (
                              <span style={{ color: '#FF8C00' }}>
                                {artisan.nom_societe}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right - Amount & Actions */}
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-[10px] uppercase mb-1" style={{ color: 'rgba(0, 255, 255, 0.4)', letterSpacing: '0.1em' }}>
                            Total TTC
                          </p>
                          <p className="font-mono text-xl font-semibold" style={{ color: '#00FF88' }}>
                            {formatCurrency(intervention.total_global_ttc)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDetailWithReset(intervention);
                            }}
                            className="p-2.5 rounded-xl transition-colors"
                            style={{
                              backgroundColor: 'rgba(0, 255, 255, 0.08)',
                              border: '1px solid rgba(0, 255, 255, 0.2)',
                              color: '#00FFFF',
                            }}
                            whileHover={{ scale: 1.05, backgroundColor: 'rgba(0, 255, 255, 0.15)' }}
                            whileTap={{ scale: 0.95 }}
                            title="Voir les détails"
                          >
                            <Eye size={18} />
                          </motion.button>
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(intervention);
                            }}
                            className="p-2.5 rounded-xl transition-colors"
                            style={{
                              backgroundColor: 'rgba(255, 140, 0, 0.08)',
                              border: '1px solid rgba(255, 140, 0, 0.2)',
                              color: '#FF8C00',
                            }}
                            whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 140, 0, 0.15)' }}
                            whileTap={{ scale: 0.95 }}
                            title="Modifier"
                          >
                            <Pencil size={18} />
                          </motion.button>
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(intervention.id);
                            }}
                            className="p-2.5 rounded-xl transition-colors"
                            style={{
                              backgroundColor: 'rgba(255, 0, 64, 0.08)',
                              border: '1px solid rgba(255, 0, 64, 0.2)',
                              color: '#FF0040',
                            }}
                            whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 0, 64, 0.15)' }}
                            whileTap={{ scale: 0.95 }}
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
                          </motion.button>
                        </div>
                      </div>
                    </div>

                    {/* Details Row */}
                    <div 
                      className="mt-5 pt-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm"
                      style={{ borderTop: '1px solid rgba(0, 255, 255, 0.08)' }}
                    >
                      <div>
                        <p className="text-[10px] uppercase mb-1" style={{ color: 'rgba(0, 255, 255, 0.4)', letterSpacing: '0.1em' }}>
                          Main d&apos;œuvre
                        </p>
                        <p className="font-mono" style={{ color: '#FF8C00' }}>{formatCurrency(intervention.total_main_oeuvre_ht)} HT</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase mb-1" style={{ color: 'rgba(0, 255, 255, 0.4)', letterSpacing: '0.1em' }}>
                          Matériel
                        </p>
                        <p className="font-mono" style={{ color: '#00FFFF' }}>{formatCurrency(intervention.total_materiel_ht)} HT</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase mb-1" style={{ color: 'rgba(0, 255, 255, 0.4)', letterSpacing: '0.1em' }}>
                          Commission
                        </p>
                        <p className="font-mono" style={{ color: '#A78BFA' }}>{formatCurrency(intervention.total_frais_ht)} HT</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase mb-1" style={{ color: 'rgba(0, 255, 255, 0.4)', letterSpacing: '0.1em' }}>
                          Adresse
                        </p>
                        <p className="truncate" style={{ color: 'rgba(0, 255, 255, 0.6)' }}>
                          {intervention.client.ville} ({intervention.client.code_postal})
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedIntervention && (
          <>
            <motion.div
              className="fixed inset-0 z-50"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseDetail}
            />

            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full max-w-4xl my-8"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: 'spring', damping: 25 }}
                onClick={e => e.stopPropagation()}
              >
                <div 
                  className="max-h-[90vh] overflow-y-auto rounded-2xl"
                  style={{ 
                    backgroundColor: '#0a0a0a',
                    border: '1px solid rgba(0, 255, 255, 0.15)',
                    boxShadow: '0 0 60px rgba(0, 255, 255, 0.1)'
                  }}
                >
                  {/* Header */}
                  <div 
                    className="sticky top-0 flex items-center justify-between p-6 z-10"
                    style={{ 
                      backgroundColor: '#0a0a0a',
                      borderBottom: '1px solid rgba(0, 255, 255, 0.1)'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-14 h-14 rounded-xl flex items-center justify-center"
                        style={{ 
                          backgroundColor: 'rgba(0, 255, 136, 0.1)',
                          border: '1px solid rgba(0, 255, 136, 0.25)'
                        }}
                      >
                        <FileText style={{ color: '#00FF88' }} size={24} />
                      </div>
                      <div>
                        <h2 
                          className="font-display text-xl uppercase"
                          style={{ color: '#00FFFF', letterSpacing: '0.1em' }}
                        >
                          {selectedIntervention.numero_devis}
                        </h2>
                        <p style={{ color: 'rgba(0, 255, 255, 0.4)', fontSize: '12px' }}>
                          Créé le {formatDateLong(selectedIntervention.date_creation)}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      onClick={handleCloseDetail}
                      className="p-2 rounded-lg"
                      style={{ color: 'rgba(0, 255, 255, 0.5)' }}
                      whileHover={{ color: '#00FFFF' }}
                    >
                      <X size={22} />
                    </motion.button>
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-6">
                    {/* Client & Artisan Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Client */}
                      <div 
                        className="p-5 rounded-xl"
                        style={{ 
                          backgroundColor: 'rgba(0, 255, 255, 0.03)',
                          border: '1px solid rgba(0, 255, 255, 0.1)'
                        }}
                      >
                        <div className="flex items-center gap-2 mb-4">
                          <User size={16} style={{ color: 'rgba(0, 255, 255, 0.5)' }} />
                          <h3 
                            className="font-display text-xs uppercase"
                            style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.15em' }}
                          >
                            Client
                          </h3>
                        </div>
                        <p className="font-medium mb-3" style={{ color: '#00FFFF' }}>
                          {selectedIntervention.client.nom}
                        </p>
                        <div className="space-y-2 text-sm" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                          <p className="flex items-center gap-2">
                            <MapPin size={14} />
                            {selectedIntervention.client.adresse}
                          </p>
                          <p className="ml-6">
                            {selectedIntervention.client.code_postal} {selectedIntervention.client.ville}
                          </p>
                          {selectedIntervention.client.telephone && (
                            <p className="flex items-center gap-2">
                              <Phone size={14} />
                              {selectedIntervention.client.telephone}
                            </p>
                          )}
                          {selectedIntervention.client.email && (
                            <p className="flex items-center gap-2">
                              <Mail size={14} />
                              {selectedIntervention.client.email}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Artisan */}
                      {selectedArtisan && (
                        <div 
                          className="p-5 rounded-xl"
                          style={{ 
                            backgroundColor: 'rgba(255, 140, 0, 0.03)',
                            border: '1px solid rgba(255, 140, 0, 0.1)'
                          }}
                        >
                          <div className="flex items-center gap-2 mb-4">
                            <Wrench size={16} style={{ color: 'rgba(255, 140, 0, 0.6)' }} />
                            <h3 
                              className="font-display text-xs uppercase"
                              style={{ color: 'rgba(255, 140, 0, 0.6)', letterSpacing: '0.15em' }}
                            >
                              Artisan
                            </h3>
                          </div>
                          <p className="font-medium mb-1" style={{ color: '#FF8C00' }}>
                            {selectedArtisan.nom_societe}
                          </p>
                          <p className="text-sm mb-3" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                            {selectedArtisan.nom_artisan}
                          </p>
                          <div className="space-y-1.5 text-sm" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                            <p>SIRET: {selectedArtisan.siret}</p>
                            <p className="flex items-center gap-2">
                              <MapPin size={14} />
                              {selectedArtisan.ville}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Lignes de facturation */}
                    <div>
                      <h3 
                        className="font-display text-xs uppercase mb-4"
                        style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.15em' }}
                      >
                        Lignes de facturation
                      </h3>
                      <div className="space-y-3">
                        {selectedIntervention.lignes.map((ligne: LigneFacturation) => {
                          const LineIcon = getLineIcon(ligne.type);
                          const colorHex = getLineColorHex(ligne.type);
                          
                          return (
                            <div
                              key={ligne.id}
                              className="p-4 rounded-xl"
                              style={{
                                backgroundColor: `${colorHex}05`,
                                border: `1px solid ${colorHex}15`
                              }}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                  <div 
                                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                                    style={{
                                      backgroundColor: `${colorHex}10`,
                                      border: `1px solid ${colorHex}25`
                                    }}
                                  >
                                    <LineIcon style={{ color: colorHex }} size={16} />
                                  </div>
                                  <div>
                                    <span 
                                      className="text-[10px] font-display uppercase"
                                      style={{ color: colorHex, letterSpacing: '0.1em' }}
                                    >
                                      {LINE_TYPE_LABELS[ligne.type]}
                                    </span>
                                    <p className="text-sm mt-1" style={{ color: 'rgba(0, 255, 255, 0.7)' }}>
                                      {ligne.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                                    {ligne.quantite} x {formatCurrency(ligne.prix_unitaire)}
                                  </p>
                                  <p className="font-mono mt-1" style={{ color: colorHex }}>
                                    {formatCurrency(ligne.total_ttc)} TTC
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Totaux */}
                    <div 
                      className="p-5 rounded-xl"
                      style={{
                        background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.05) 0%, rgba(0, 255, 255, 0.03) 100%)',
                        border: '1px solid rgba(0, 255, 136, 0.15)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp size={16} style={{ color: 'rgba(0, 255, 136, 0.6)' }} />
                        <h3 
                          className="font-display text-xs uppercase"
                          style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.15em' }}
                        >
                          Récapitulatif
                        </h3>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span style={{ color: '#FF8C00' }}>Main d&apos;œuvre HT</span>
                          <span className="font-mono" style={{ color: '#FF8C00' }}>
                            {formatCurrency(selectedIntervention.total_main_oeuvre_ht)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span style={{ color: '#00FFFF' }}>Matériel HT</span>
                          <span className="font-mono" style={{ color: '#00FFFF' }}>
                            {formatCurrency(selectedIntervention.total_materiel_ht)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span style={{ color: '#A78BFA' }}>Commission (30%) HT</span>
                          <span className="font-mono" style={{ color: '#A78BFA' }}>
                            {formatCurrency(selectedIntervention.total_frais_ht)}
                          </span>
                        </div>
                        <div style={{ borderTop: '1px solid rgba(0, 255, 255, 0.1)' }} className="my-3" />
                        <div className="flex justify-between">
                          <span style={{ color: 'rgba(0, 255, 255, 0.6)' }}>Total HT</span>
                          <span className="font-mono" style={{ color: '#00FFFF' }}>
                            {formatCurrency(selectedIntervention.total_global_ht)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-lg pt-2">
                          <div className="flex items-center gap-2">
                            <Sparkles size={16} style={{ color: '#00FF88' }} />
                            <span 
                              className="font-display uppercase"
                              style={{ color: '#00FF88', letterSpacing: '0.1em', fontSize: '13px' }}
                            >
                              Total TTC
                            </span>
                          </div>
                          <span 
                            className="font-mono font-bold text-2xl"
                            style={{ 
                              color: '#00FF88',
                              textShadow: '0 0 20px rgba(0, 255, 136, 0.4)'
                            }}
                          >
                            {formatCurrency(selectedIntervention.total_global_ttc)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <HexButton
                        onClick={handleGeneratePDF}
                        className="flex-1"
                        hexShape={false}
                        disabled={!selectedArtisan}
                      >
                        Générer PDFs
                      </HexButton>
                      <HexButton
                        variant="secondary"
                        onClick={() => handleEdit(selectedIntervention)}
                        className="flex-1"
                        hexShape={false}
                        style={{ 
                          backgroundColor: 'rgba(255, 140, 0, 0.1)',
                          borderColor: 'rgba(255, 140, 0, 0.3)',
                          color: '#FF8C00'
                        }}
                      >
                        Modifier
                      </HexButton>
                      <HexButton
                        variant="secondary"
                        onClick={handleCloseDetail}
                        hexShape={false}
                      >
                        Fermer
                      </HexButton>
                    </div>

                    {/* Email Error */}
                    <AnimatePresence>
                      {emailError && (
                        <motion.div
                          className="flex items-center gap-3 p-4 rounded-xl"
                          style={{
                            backgroundColor: 'rgba(255, 0, 64, 0.08)',
                            border: '1px solid rgba(255, 0, 64, 0.2)',
                          }}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <AlertCircle size={18} style={{ color: '#FF0040', flexShrink: 0 }} />
                          <p className="text-sm" style={{ color: '#FF0040' }}>{emailError}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Email Actions */}
                    {selectedArtisan && (
                      <div 
                        className="p-5 rounded-xl space-y-3"
                        style={{
                          backgroundColor: 'rgba(167, 139, 250, 0.03)',
                          border: '1px solid rgba(167, 139, 250, 0.12)',
                        }}
                      >
                        <div className="flex items-center gap-2 mb-4">
                          <Mail size={16} style={{ color: 'rgba(167, 139, 250, 0.6)' }} />
                          <h3 
                            className="font-display text-xs uppercase"
                            style={{ color: 'rgba(167, 139, 250, 0.6)', letterSpacing: '0.15em' }}
                          >
                            Envoi par email
                          </h3>
                          <span className="text-[10px] ml-auto" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                            via payment@monjoel.com
                          </span>
                        </div>

                        {/* Button 1: Envoyer Devis Global */}
                        <motion.button
                          onClick={() => handleSendDevisGlobal(selectedIntervention, selectedArtisan)}
                          disabled={sendingDevis || sentDevis}
                          className="w-full flex items-center gap-3 p-3.5 rounded-xl transition-all disabled:opacity-60"
                          style={{
                            backgroundColor: sentDevis ? 'rgba(0, 255, 136, 0.08)' : 'rgba(0, 255, 255, 0.05)',
                            border: sentDevis ? '1px solid rgba(0, 255, 136, 0.25)' : '1px solid rgba(0, 255, 255, 0.15)',
                          }}
                          whileHover={!sendingDevis && !sentDevis ? { backgroundColor: 'rgba(0, 255, 255, 0.1)' } : {}}
                          whileTap={!sendingDevis && !sentDevis ? { scale: 0.98 } : {}}
                        >
                          <div 
                            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: sentDevis ? 'rgba(0, 255, 136, 0.15)' : 'rgba(0, 255, 255, 0.1)',
                              border: sentDevis ? '1px solid rgba(0, 255, 136, 0.3)' : '1px solid rgba(0, 255, 255, 0.2)',
                            }}
                          >
                            {sendingDevis ? (
                              <Loader2 size={16} className="animate-spin" style={{ color: '#00FFFF' }} />
                            ) : sentDevis ? (
                              <Check size={16} style={{ color: '#00FF88' }} />
                            ) : (
                              <Send size={16} style={{ color: '#00FFFF' }} />
                            )}
                          </div>
                          <div className="text-left flex-1">
                            <p className="text-sm font-medium" style={{ color: sentDevis ? '#00FF88' : '#00FFFF' }}>
                              {sendingDevis ? 'Envoi en cours...' : sentDevis ? 'Devis envoyé !' : 'Envoyer Devis Global'}
                            </p>
                            <p className="text-[11px]" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                              PDF + lien paiement → {selectedIntervention.client.email || 'email manquant'}
                            </p>
                          </div>
                        </motion.button>

                        {/* Button 2: Envoyer Facture Artisan */}
                        <motion.button
                          onClick={() => handleSendFactureArtisan(selectedIntervention, selectedArtisan)}
                          disabled={sendingFactureArtisan || sentFactureArtisan}
                          className="w-full flex items-center gap-3 p-3.5 rounded-xl transition-all disabled:opacity-60"
                          style={{
                            backgroundColor: sentFactureArtisan ? 'rgba(0, 255, 136, 0.08)' : 'rgba(255, 140, 0, 0.05)',
                            border: sentFactureArtisan ? '1px solid rgba(0, 255, 136, 0.25)' : '1px solid rgba(255, 140, 0, 0.15)',
                          }}
                          whileHover={!sendingFactureArtisan && !sentFactureArtisan ? { backgroundColor: 'rgba(255, 140, 0, 0.1)' } : {}}
                          whileTap={!sendingFactureArtisan && !sentFactureArtisan ? { scale: 0.98 } : {}}
                        >
                          <div 
                            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: sentFactureArtisan ? 'rgba(0, 255, 136, 0.15)' : 'rgba(255, 140, 0, 0.1)',
                              border: sentFactureArtisan ? '1px solid rgba(0, 255, 136, 0.3)' : '1px solid rgba(255, 140, 0, 0.2)',
                            }}
                          >
                            {sendingFactureArtisan ? (
                              <Loader2 size={16} className="animate-spin" style={{ color: '#FF8C00' }} />
                            ) : sentFactureArtisan ? (
                              <Check size={16} style={{ color: '#00FF88' }} />
                            ) : (
                              <Send size={16} style={{ color: '#FF8C00' }} />
                            )}
                          </div>
                          <div className="text-left flex-1">
                            <p className="text-sm font-medium" style={{ color: sentFactureArtisan ? '#00FF88' : '#FF8C00' }}>
                              {sendingFactureArtisan ? 'Envoi en cours...' : sentFactureArtisan ? 'Factures envoyées !' : 'Envoyer Factures au Client'}
                            </p>
                            <p className="text-[11px]" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                              Facture artisan + matériel → {selectedIntervention.client.email || 'email manquant'}
                            </p>
                          </div>
                        </motion.button>

                        {/* Button 3: Envoyer Facture Commission à l'artisan */}
                        <motion.button
                          onClick={() => handleSendFacturesMatFrais(selectedIntervention, selectedArtisan)}
                          disabled={sendingFactures || sentFactures}
                          className="w-full flex items-center gap-3 p-3.5 rounded-xl transition-all disabled:opacity-60"
                          style={{
                            backgroundColor: sentFactures ? 'rgba(0, 255, 136, 0.08)' : 'rgba(167, 139, 250, 0.05)',
                            border: sentFactures ? '1px solid rgba(0, 255, 136, 0.25)' : '1px solid rgba(167, 139, 250, 0.15)',
                          }}
                          whileHover={!sendingFactures && !sentFactures ? { backgroundColor: 'rgba(167, 139, 250, 0.1)' } : {}}
                          whileTap={!sendingFactures && !sentFactures ? { scale: 0.98 } : {}}
                        >
                          <div 
                            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: sentFactures ? 'rgba(0, 255, 136, 0.15)' : 'rgba(167, 139, 250, 0.1)',
                              border: sentFactures ? '1px solid rgba(0, 255, 136, 0.3)' : '1px solid rgba(167, 139, 250, 0.2)',
                            }}
                          >
                            {sendingFactures ? (
                              <Loader2 size={16} className="animate-spin" style={{ color: '#A78BFA' }} />
                            ) : sentFactures ? (
                              <Check size={16} style={{ color: '#00FF88' }} />
                            ) : (
                              <Send size={16} style={{ color: '#A78BFA' }} />
                            )}
                          </div>
                          <div className="text-left flex-1">
                            <p className="text-sm font-medium" style={{ color: sentFactures ? '#00FF88' : '#A78BFA' }}>
                              {sendingFactures ? 'Envoi en cours...' : sentFactures ? 'Facture envoyée !' : 'Envoyer Facture Commission'}
                            </p>
                            <p className="text-[11px]" style={{ color: 'rgba(0, 255, 255, 0.4)' }}>
                              Facture frais/commission → {selectedArtisan.email || 'email artisan manquant'}
                            </p>
                          </div>
                        </motion.button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* PDF Preview Modal */}
      {selectedIntervention && selectedArtisan && (
        <PDFPreview
          isOpen={isPDFPreviewOpen}
          onClose={() => setIsPDFPreviewOpen(false)}
          intervention={selectedIntervention}
          artisan={selectedArtisan}
          joelInfo={joelConfig}
        />
      )}
    </div>
  );
}
