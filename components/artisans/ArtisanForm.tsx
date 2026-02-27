'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Loader2 } from 'lucide-react';
import { Artisan, ArtisanFormData, Metier, METIER_LABELS } from '@/types';
import { HexButton, GlassPanel } from '@/components/jarvis';
import { uploadLogoLocal } from '@/lib/storage';

interface ArtisanFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ArtisanFormData) => Promise<void>;
  editingArtisan?: Artisan | null;
}

const initialFormData: ArtisanFormData = {
  nom_societe: '',
  nom_artisan: '',
  metier: 'autre',
  adresse: '',
  code_postal: '',
  ville: '',
  siret: '',
  telephone: '',
  email: '',
  logo_url: null,
};

export function ArtisanForm({ isOpen, onClose, onSubmit, editingArtisan }: ArtisanFormProps) {
  const [formData, setFormData] = useState<ArtisanFormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset form when editing artisan changes
  useEffect(() => {
    if (editingArtisan) {
      setFormData({
        nom_societe: editingArtisan.nom_societe,
        nom_artisan: editingArtisan.nom_artisan,
        metier: editingArtisan.metier || 'autre',
        adresse: editingArtisan.adresse,
        code_postal: editingArtisan.code_postal,
        ville: editingArtisan.ville,
        siret: editingArtisan.siret,
        telephone: editingArtisan.telephone,
        email: editingArtisan.email || '',
        logo_url: editingArtisan.logo_url,
      });
    } else {
      setFormData(initialFormData);
    }
  }, [editingArtisan, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const base64 = await uploadLogoLocal(file);
      if (base64) {
        setFormData(prev => ({ ...prev, logo_url: base64 }));
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      setFormData(initialFormData);
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={e => e.stopPropagation()}
            >
              <GlassPanel className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" glow>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-glass-border">
                  <div>
                    <h2 className="font-display text-xl uppercase tracking-wider text-jarvis-cyan">
                      {editingArtisan ? 'Modifier Artisan' : 'Nouvel Artisan'}
                    </h2>
                    <p className="text-sm text-jarvis-cyan/50 mt-1">
                      {editingArtisan ? 'Mettez à jour les informations' : 'Ajoutez un artisan partenaire'}
                    </p>
                  </div>
                  <button
                    onClick={handleClose}
                    className="p-2 rounded-lg hover:bg-jarvis-cyan/10 transition-colors"
                  >
                    <X className="text-jarvis-cyan" size={20} />
                  </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  {/* Logo Upload */}
                  <div className="flex items-center gap-6">
                    <div
                      className="relative w-24 h-24 rounded-xl bg-jarvis-bg border-2 border-dashed border-jarvis-cyan/30 overflow-hidden cursor-pointer hover:border-jarvis-cyan/50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {formData.logo_url ? (
                        <img
                          src={formData.logo_url}
                          alt="Logo"
                          className="w-full h-full object-contain p-2"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                          {isUploading ? (
                            <Loader2 className="text-jarvis-cyan animate-spin" size={24} />
                          ) : (
                            <>
                              <Upload className="text-jarvis-cyan/30" size={24} />
                              <span className="text-xs text-jarvis-cyan/30 mt-1">Logo</span>
                            </>
                          )}
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm text-jarvis-cyan/70">
                        Cliquez pour télécharger le logo de l&apos;artisan
                      </p>
                      <p className="text-xs text-jarvis-cyan/40 mt-1">
                        Format recommandé : PNG ou JPG (max 500KB)
                      </p>
                    </div>
                  </div>

                  {/* Company Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label-jarvis">Nom de la Société *</label>
                      <input
                        type="text"
                        name="nom_societe"
                        value={formData.nom_societe}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: Électricité Pro SARL"
                        required
                      />
                    </div>
                    <div>
                      <label className="label-jarvis">Nom de l&apos;Artisan *</label>
                      <input
                        type="text"
                        name="nom_artisan"
                        value={formData.nom_artisan}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: Jean Dupont"
                        required
                      />
                    </div>
                  </div>

                  {/* Métier */}
                  <div>
                    <label className="label-jarvis">Métier *</label>
                    <select
                      name="metier"
                      value={formData.metier}
                      onChange={(e) => setFormData(prev => ({ ...prev, metier: e.target.value as Metier }))}
                      className="input-jarvis w-full"
                      required
                    >
                      {(Object.keys(METIER_LABELS) as Metier[]).map((key) => (
                        <option key={key} value={key}>
                          {METIER_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="label-jarvis">Adresse *</label>
                    <input
                      type="text"
                      name="adresse"
                      value={formData.adresse}
                      onChange={handleInputChange}
                      className="input-jarvis"
                      placeholder="Ex: 123 Rue de la Paix"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label-jarvis">Code Postal *</label>
                      <input
                        type="text"
                        name="code_postal"
                        value={formData.code_postal}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: 75001"
                        required
                      />
                    </div>
                    <div>
                      <label className="label-jarvis">Ville *</label>
                      <input
                        type="text"
                        name="ville"
                        value={formData.ville}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: Paris"
                        required
                      />
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label-jarvis">Téléphone *</label>
                      <input
                        type="tel"
                        name="telephone"
                        value={formData.telephone}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: 06 12 34 56 78"
                        required
                      />
                    </div>
                    <div>
                      <label className="label-jarvis">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="input-jarvis"
                        placeholder="Ex: contact@entreprise.fr"
                      />
                    </div>
                  </div>

                  {/* SIRET */}
                  <div>
                    <label className="label-jarvis">SIRET *</label>
                    <input
                      type="text"
                      name="siret"
                      value={formData.siret}
                      onChange={handleInputChange}
                      className="input-jarvis font-mono"
                      placeholder="Ex: 123 456 789 00012"
                      required
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-4 pt-4 border-t border-glass-border">
                    <HexButton
                      type="button"
                      variant="secondary"
                      onClick={handleClose}
                      hexShape={false}
                    >
                      Annuler
                    </HexButton>
                    <HexButton
                      type="submit"
                      loading={isLoading}
                      hexShape={false}
                    >
                      {editingArtisan ? 'Mettre à jour' : 'Ajouter'}
                    </HexButton>
                  </div>
                </form>
              </GlassPanel>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
