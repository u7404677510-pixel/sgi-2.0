'use client';

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Users, AlertTriangle, Sparkles, ChevronDown } from 'lucide-react';
import { useArtisanStore, useArtisanHydration } from '@/stores/artisanStore';
import { useDevisStore } from '@/stores/devisStore';
import { ArtisanCard, ArtisanForm } from '@/components/artisans';
import { GlassPanel, HexButton, NeonText } from '@/components/jarvis';
import { Artisan, ArtisanFormData, Metier, METIER_LABELS, METIER_COLORS } from '@/types';

export default function ArtisansPage() {
  const { artisans, error, addArtisan, updateArtisan, deleteArtisan } = useArtisanStore();
  const hasHydrated = useArtisanHydration();
  const { interventions, subscribeToInterventions } = useDevisStore();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingArtisan, setEditingArtisan] = useState<Artisan | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<Artisan | null>(null);
  const [filterMetier, setFilterMetier] = useState<Metier | 'tous'>('tous');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const unsub = subscribeToInterventions();
    return () => unsub();
  }, [subscribeToInterventions]);

  const interventionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    interventions.forEach(i => {
      counts[i.artisan_id] = (counts[i.artisan_id] || 0) + 1;
    });
    return counts;
  }, [interventions]);

  const handleSubmit = async (data: ArtisanFormData) => {
    if (editingArtisan) {
      await updateArtisan(editingArtisan.id, data);
    } else {
      await addArtisan(data);
    }
    setEditingArtisan(null);
  };

  const handleEdit = (artisan: Artisan) => {
    setEditingArtisan(artisan);
    setIsFormOpen(true);
  };

  const handleDelete = async (artisan: Artisan) => {
    setDeleteConfirm(artisan);
  };

  const confirmDelete = async () => {
    if (deleteConfirm) {
      await deleteArtisan(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  const filteredArtisans = artisans.filter(artisan => {
    const q = searchQuery.toLowerCase();
    const metierLabel = artisan.metier ? METIER_LABELS[artisan.metier]?.toLowerCase() || '' : '';
    const matchesSearch =
      artisan.nom_societe.toLowerCase().includes(q) ||
      artisan.nom_artisan.toLowerCase().includes(q) ||
      artisan.ville.toLowerCase().includes(q) ||
      metierLabel.includes(q);
    const matchesMetier = filterMetier === 'tous' || artisan.metier === filterMetier;
    return matchesSearch && matchesMetier;
  });

  const isLoading = !mounted || !hasHydrated;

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
              backgroundColor: 'rgba(0, 255, 255, 0.1)',
              border: '1px solid rgba(0, 255, 255, 0.25)',
              boxShadow: '0 0 30px rgba(0, 255, 255, 0.15)',
            }}
            whileHover={{ scale: 1.05 }}
          >
            <Users style={{ color: '#00FFFF' }} size={28} />
          </motion.div>
          <div>
            <div className="flex items-center gap-3">
              <NeonText as="h1" className="text-2xl font-bold uppercase tracking-wider">
                Artisans
              </NeonText>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles size={16} style={{ color: 'rgba(0, 255, 255, 0.5)' }} />
              </motion.div>
            </div>
            <p style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
              Gestion des partenaires
            </p>
          </div>
        </div>

        <HexButton
          icon={Plus}
          onClick={() => {
            setEditingArtisan(null);
            setIsFormOpen(true);
          }}
        >
          Nouvel Artisan
        </HexButton>
      </motion.div>

      {/* Search & Filter Bar */}
      <motion.div
        className="flex flex-col md:flex-row gap-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Search */}
        <div className="flex-grow relative">
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'rgba(0, 255, 255, 0.3)',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Rechercher un artisan..."
            className="w-full py-3.5 rounded-xl"
            style={{
              paddingLeft: '48px',
              paddingRight: '16px',
              backgroundColor: 'rgba(10, 10, 10, 0.8)',
              border: '1px solid rgba(0, 255, 255, 0.15)',
              color: '#00FFFF',
              fontSize: '14px',
              outline: 'none',
            }}
          />
        </div>

        {/* Métier Dropdown Filter */}
        <div className="relative">
          <select
            value={filterMetier}
            onChange={e => setFilterMetier(e.target.value as Metier | 'tous')}
            className="appearance-none px-5 pr-10 py-3.5 rounded-xl text-sm font-medium uppercase tracking-wider cursor-pointer"
            style={{
              backgroundColor: 'rgba(10, 10, 10, 0.8)',
              border: `1px solid ${filterMetier !== 'tous' ? `${METIER_COLORS[filterMetier as Metier]}50` : 'rgba(0, 255, 255, 0.15)'}`,
              color: filterMetier !== 'tous' ? METIER_COLORS[filterMetier as Metier] : '#00FFFF',
              outline: 'none',
              minWidth: '180px',
            }}
          >
            <option value="tous">Tous les métiers</option>
            {(Object.keys(METIER_LABELS) as Metier[]).map((metier) => {
              const count = artisans.filter(a => a.metier === metier).length;
              return (
                <option key={metier} value={metier}>
                  {METIER_LABELS[metier]} ({count})
                </option>
              );
            })}
          </select>
          <ChevronDown
            size={16}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: filterMetier !== 'tous' ? METIER_COLORS[filterMetier as Metier] : 'rgba(0, 255, 255, 0.4)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Stats */}
        <motion.div 
          className="flex items-center gap-5 px-6 py-3 rounded-xl"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.8)',
            border: '1px solid rgba(0, 255, 255, 0.15)',
          }}
        >
          <div className="text-center">
            <p className="text-2xl font-display font-bold" style={{ color: '#00FFFF' }}>{artisans.length}</p>
            <p className="text-[10px] uppercase" style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}>Total</p>
          </div>
          <div style={{ width: '1px', height: '32px', backgroundColor: 'rgba(0, 255, 255, 0.15)' }} />
          <div className="text-center">
            <p className="text-2xl font-display font-bold" style={{ color: '#00FF88' }}>{filteredArtisans.length}</p>
            <p className="text-[10px] uppercase" style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}>Affichés</p>
          </div>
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

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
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
            <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
              Chargement des artisans...
            </span>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && artisans.length === 0 && (
        <motion.div
          className="flex flex-col items-center justify-center py-24"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div 
            className="w-28 h-28 rounded-2xl flex items-center justify-center mb-8"
            style={{
              backgroundColor: 'rgba(0, 255, 255, 0.05)',
              border: '1px solid rgba(0, 255, 255, 0.15)',
            }}
            animate={{ 
              boxShadow: [
                '0 0 20px rgba(0, 255, 255, 0.1)',
                '0 0 40px rgba(0, 255, 255, 0.2)',
                '0 0 20px rgba(0, 255, 255, 0.1)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Users style={{ color: 'rgba(0, 255, 255, 0.3)' }} size={48} />
          </motion.div>
          <h3 className="font-display text-xl mb-3" style={{ color: '#00FFFF' }}>
            Aucun artisan
          </h3>
          <p className="mb-8 text-center max-w-sm" style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '14px' }}>
            Commencez par ajouter votre premier artisan partenaire pour créer des devis
          </p>
          <HexButton
            icon={Plus}
            onClick={() => setIsFormOpen(true)}
          >
            Ajouter un artisan
          </HexButton>
        </motion.div>
      )}

      {/* Artisans Grid */}
      {!isLoading && filteredArtisans.length > 0 && (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {filteredArtisans.map((artisan, index) => (
            <ArtisanCard
              key={artisan.id}
              artisan={artisan}
              onEdit={handleEdit}
              onDelete={handleDelete}
              interventionCount={interventionCounts[artisan.id] || 0}
              index={index}
            />
          ))}
        </motion.div>
      )}

      {/* No Results */}
      {!isLoading && artisans.length > 0 && filteredArtisans.length === 0 && (
        <motion.div
          className="flex flex-col items-center justify-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Search style={{ color: 'rgba(0, 255, 255, 0.3)' }} size={48} className="mb-4" />
          <p style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
            Aucun résultat pour &quot;{searchQuery}&quot;
          </p>
        </motion.div>
      )}

      {/* Form Modal */}
      <ArtisanForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingArtisan(null);
        }}
        onSubmit={handleSubmit}
        editingArtisan={editingArtisan}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <>
            <motion.div
              className="fixed inset-0 z-50"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full max-w-md p-6 rounded-xl"
                style={{
                  backgroundColor: '#0a0a0a',
                  border: '1px solid rgba(255, 0, 64, 0.2)',
                  boxShadow: '0 0 40px rgba(255, 0, 64, 0.15)',
                }}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
              >
                <div className="flex items-center gap-4 mb-5">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: 'rgba(255, 0, 64, 0.1)',
                      border: '1px solid rgba(255, 0, 64, 0.3)',
                    }}
                  >
                    <AlertTriangle style={{ color: '#FF0040' }} size={24} />
                  </div>
                  <div>
                    <h3 
                      className="font-display text-lg uppercase"
                      style={{ color: '#FF0040', letterSpacing: '0.1em' }}
                    >
                      Confirmer
                    </h3>
                    <p style={{ color: 'rgba(255, 0, 64, 0.6)', fontSize: '12px' }}>
                      Suppression définitive
                    </p>
                  </div>
                </div>
                <p className="mb-6" style={{ color: 'rgba(0, 255, 255, 0.7)', fontSize: '14px' }}>
                  Voulez-vous vraiment supprimer{' '}
                  <span style={{ color: '#00FFFF', fontWeight: 600 }}>{deleteConfirm.nom_societe}</span> ?
                  Cette action est irréversible.
                </p>
                <div className="flex items-center justify-end gap-3">
                  <HexButton
                    variant="secondary"
                    onClick={() => setDeleteConfirm(null)}
                    hexShape={false}
                  >
                    Annuler
                  </HexButton>
                  <HexButton
                    variant="danger"
                    onClick={confirmDelete}
                    hexShape={false}
                  >
                    Supprimer
                  </HexButton>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
