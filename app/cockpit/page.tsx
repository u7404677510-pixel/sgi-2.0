'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, AlertTriangle, Check, Zap, Sparkles, Link } from 'lucide-react';
import { useDevisStore } from '@/stores/devisStore';
import { useArtisanStore, useArtisanHydration } from '@/stores/artisanStore';
import { useConfigStore } from '@/stores/configStore';
import { ArtisanSelector } from '@/components/artisans';
import { ClientInfo, LineEditor, Calculator, PDFPreview } from '@/components/cockpit';
import { GlassPanel, NeonText } from '@/components/jarvis';
import { Client, LigneFacturation, LineType, Intervention } from '@/types';

export default function CockpitPage() {
  const {
    currentDevis,
    error,
    initNewDevis,
    setArtisan,
    setClient,
    setCommission,
    setLienPaiement,
    addLigne,
    updateLigne,
    removeLigne,
    reorderLignes,
    saveDevis,
    getTotals,
  } = useDevisStore();

  const { artisans, selectedArtisan, selectArtisan, getArtisanById } = useArtisanStore();
  const hasHydrated = useArtisanHydration();
  const { joelConfig } = useConfigStore();
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isPDFPreviewOpen, setIsPDFPreviewOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!currentDevis && mounted) {
      initNewDevis();
    }
  }, [initNewDevis, currentDevis, mounted]);

  useEffect(() => {
    if (currentDevis?.artisan_id && !selectedArtisan && hasHydrated) {
      const artisan = getArtisanById(currentDevis.artisan_id);
      if (artisan) {
        selectArtisan(artisan);
      }
    }
  }, [currentDevis, selectedArtisan, getArtisanById, selectArtisan, hasHydrated]);

  const handleArtisanSelect = (artisan: typeof selectedArtisan) => {
    if (artisan) {
      selectArtisan(artisan);
      setArtisan(artisan.id);
    }
  };

  const handleClientChange = (client: Client) => {
    setClient(client);
  };

  const handleAddLine = (type: LineType) => {
    addLigne(type);
  };

  const handleUpdateLine = (id: string, updates: Partial<LigneFacturation>) => {
    updateLigne(id, updates);
  };

  const handleRemoveLine = (id: string) => {
    removeLigne(id);
  };

  const handleReorderLines = (lignes: LigneFacturation[]) => {
    reorderLignes(lignes);
  };

  const isEditMode = Boolean(currentDevis?.id);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    const id = await saveDevis();
    setIsSaving(false);
    if (id) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        // Ne pas réinitialiser si c'est une modification
        if (!isEditMode) {
          initNewDevis();
          selectArtisan(null);
        }
      }, 2000);
    }
  };

  const handleNewDevis = () => {
    initNewDevis();
    selectArtisan(null);
  };

  const handleGeneratePDF = () => {
    if (!isValid || !selectedArtisan) return;
    setIsPDFPreviewOpen(true);
  };

  const totals = getTotals();
  const isValid = Boolean(
    currentDevis?.artisan_id &&
    currentDevis?.client?.nom &&
    currentDevis?.client?.adresse &&
    currentDevis?.client?.code_postal &&
    currentDevis?.client?.ville &&
    (currentDevis?.lignes?.length || 0) > 0
  );

  const getFullIntervention = (): Intervention | null => {
    if (!currentDevis || !isValid) return null;
    
    return {
      id: currentDevis.id || 'draft',
      numero_devis: currentDevis.numero_devis || '',
      date_creation: currentDevis.date_creation || new Date().toISOString(),
      artisan_id: currentDevis.artisan_id || '',
      client: currentDevis.client!,
      lignes: currentDevis.lignes || [],
      lien_paiement: currentDevis.lien_paiement || '',
      commission_ht: totals.commission_ht,
      commission_ttc: totals.commission_ttc,
      total_main_oeuvre_ht: totals.total_main_oeuvre_ht,
      total_materiel_ht: totals.total_materiel_ht,
      total_frais_ht: totals.total_frais_ht,
      total_global_ht: totals.total_global_ht,
      total_global_ttc: totals.total_global_ttc,
      statut: currentDevis.statut || 'brouillon',
      created_at: currentDevis.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  };

  if (!mounted || !currentDevis) {
    return (
      <div 
        className="flex items-center justify-center min-h-[60vh]"
        style={{ backgroundColor: '#030303' }}
      >
        <div className="flex flex-col items-center gap-4">
          <motion.div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{
              border: '2px solid rgba(0, 255, 255, 0.3)',
              borderTopColor: '#00FFFF',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <span 
            className="text-sm font-mono"
            style={{ color: 'rgba(0, 255, 255, 0.5)' }}
          >
            Initialisation du système...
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
              backgroundColor: 'rgba(255, 140, 0, 0.1)',
              border: '1px solid rgba(255, 140, 0, 0.3)',
              boxShadow: '0 0 30px rgba(255, 140, 0, 0.15)',
            }}
            whileHover={{ scale: 1.05 }}
          >
            <FileText style={{ color: '#FF8C00' }} size={28} />
          </motion.div>
          <div>
            <div className="flex items-center gap-3">
              <NeonText as="h1" className="text-2xl font-bold uppercase tracking-wider" color="orange">
                Cockpit
              </NeonText>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles size={16} style={{ color: 'rgba(255, 140, 0, 0.5)' }} />
              </motion.div>
            </div>
            <p style={{ color: isEditMode ? '#FF8C00' : 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
              {isEditMode ? 'Modification du devis' : 'Interface de création de devis'}
            </p>
          </div>
        </div>

        {/* Devis Number Badge */}
        <motion.div 
          className="flex items-center gap-4 px-6 py-4 rounded-xl"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.8)',
            border: '1px solid rgba(0, 255, 255, 0.15)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
          }}
        >
          <div className="flex items-center gap-2">
            <Zap size={14} style={{ color: 'rgba(0, 255, 255, 0.4)' }} />
            <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '10px', letterSpacing: '0.15em' }} className="uppercase">
              Devis N°
            </span>
          </div>
          <span 
            className="font-mono font-semibold"
            style={{ color: '#00FFFF', fontSize: '15px' }}
          >
            {currentDevis.numero_devis}
          </span>
          
          <AnimatePresence>
            {saveSuccess && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="flex items-center gap-2 ml-2 px-3 py-1 rounded-full"
                style={{
                  backgroundColor: 'rgba(0, 255, 136, 0.15)',
                  border: '1px solid rgba(0, 255, 136, 0.3)',
                }}
              >
                <Check size={14} style={{ color: '#00FF88' }} />
                <span style={{ color: '#00FF88', fontSize: '12px' }}>Sauvegardé</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="mb-8 p-5 rounded-xl flex items-center gap-4"
            style={{
              backgroundColor: 'rgba(255, 0, 64, 0.08)',
              border: '1px solid rgba(255, 0, 64, 0.2)',
            }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(255, 0, 64, 0.15)',
                border: '1px solid rgba(255, 0, 64, 0.3)',
              }}
            >
              <AlertTriangle style={{ color: '#FF0040' }} size={18} />
            </div>
            <p style={{ color: '#FF0040' }}>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Artisan Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative z-50"
          >
            <GlassPanel className="p-6">
              <div className="flex items-center gap-4 mb-5">
                <div 
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(0, 255, 255, 0.08)',
                    border: '1px solid rgba(0, 255, 255, 0.2)',
                  }}
                >
                  <FileText style={{ color: '#00FFFF' }} size={18} />
                </div>
                <div>
                  <h3 
                    className="font-display text-sm uppercase"
                    style={{ color: '#00FFFF', letterSpacing: '0.15em' }}
                  >
                    Artisan Partenaire
                  </h3>
                  <p style={{ color: 'rgba(0, 255, 255, 0.4)', fontSize: '12px' }}>
                    Sélectionnez l&apos;artisan pour ce devis
                  </p>
                </div>
              </div>
              
              {hasHydrated ? (
                <ArtisanSelector
                  artisans={artisans}
                  selectedArtisan={selectedArtisan}
                  onSelect={handleArtisanSelect}
                />
              ) : (
                <div 
                  className="px-4 py-4 rounded-xl"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(0, 255, 255, 0.1)',
                    color: 'rgba(0, 255, 255, 0.5)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="w-4 h-4 rounded-full"
                      style={{ border: '2px solid rgba(0, 255, 255, 0.3)', borderTopColor: '#00FFFF' }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                    Chargement des artisans...
                  </div>
                </div>
              )}
              
              {hasHydrated && artisans.length === 0 && (
                <p className="text-sm mt-4" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                  Aucun artisan disponible.{' '}
                  <a 
                    href="/artisans" 
                    className="underline hover:no-underline transition-all"
                    style={{ color: '#00FFFF' }}
                  >
                    Ajoutez-en un ici
                  </a>.
                </p>
              )}
            </GlassPanel>
          </motion.div>

          {/* Client Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ClientInfo
              client={currentDevis.client || { nom: '', adresse: '', code_postal: '', ville: '', email: '' }}
              onChange={handleClientChange}
            />
          </motion.div>

          {/* Lien de paiement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <GlassPanel className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(167, 139, 250, 0.1)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                  }}
                >
                  <Link style={{ color: '#A78BFA' }} size={18} />
                </div>
                <div>
                  <h3 className="font-display text-sm uppercase"
                    style={{ color: '#A78BFA', letterSpacing: '0.15em' }}
                  >
                    Lien de paiement
                  </h3>
                  <p style={{ color: 'rgba(167, 139, 250, 0.4)', fontSize: '12px' }}>
                    Inclus dans le mail du devis envoyé au client
                  </p>
                </div>
              </div>
              <input
                type="url"
                value={currentDevis.lien_paiement || ''}
                onChange={e => setLienPaiement(e.target.value)}
                className="input-jarvis"
                placeholder="https://pay.example.com/..."
                style={{ borderColor: 'rgba(167, 139, 250, 0.2)' }}
              />
            </GlassPanel>
          </motion.div>

          {/* Line Editor */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <LineEditor
              lignes={currentDevis.lignes || []}
              onAddLine={handleAddLine}
              onUpdateLine={handleUpdateLine}
              onRemoveLine={handleRemoveLine}
              onReorderLines={handleReorderLines}
            />
          </motion.div>
        </div>

        {/* Right Column - Calculator */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:sticky lg:top-24 h-fit"
        >
          <Calculator
            totals={totals}
            onGeneratePDF={handleGeneratePDF}
            onSave={handleSave}
            onCommissionChange={setCommission}
            onNewDevis={handleNewDevis}
            isValid={isValid}
            isSaving={isSaving}
            isEdit={isEditMode}
          />
        </motion.div>
      </div>

      {/* PDF Preview Modal */}
      {selectedArtisan && getFullIntervention() && (
        <PDFPreview
          isOpen={isPDFPreviewOpen}
          onClose={() => setIsPDFPreviewOpen(false)}
          intervention={getFullIntervention()!}
          artisan={selectedArtisan}
          joelInfo={joelConfig}
        />
      )}
    </div>
  );
}
