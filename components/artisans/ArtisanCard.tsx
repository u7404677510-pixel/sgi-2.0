'use client';

import { motion } from 'framer-motion';
import { Artisan, METIER_LABELS, METIER_COLORS } from '@/types';
import { Phone, Mail, MapPin, Building2, Edit, Trash2, Wrench, ClipboardList } from 'lucide-react';
import { IconButton } from '@/components/jarvis';

interface ArtisanCardProps {
  artisan: Artisan;
  onEdit: (artisan: Artisan) => void;
  onDelete: (artisan: Artisan) => void;
  interventionCount?: number;
  index?: number;
}

export function ArtisanCard({ artisan, onEdit, onDelete, interventionCount = 0, index = 0 }: ArtisanCardProps) {
  return (
    <motion.div
      className="relative group"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Hexagonal Card */}
      <div className="relative bg-glass-bg backdrop-blur-glass border border-glass-border rounded-2xl overflow-hidden">
        {/* Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-jarvis-cyan to-transparent" />
        
        {/* Content */}
        <div className="p-6">
          {/* Header with Logo */}
          <div className="flex items-start gap-4 mb-4">
            <div className="relative w-16 h-16 rounded-xl bg-jarvis-bg border border-jarvis-cyan/30 overflow-hidden flex-shrink-0">
              {artisan.logo_url ? (
                <img
                  src={artisan.logo_url}
                  alt={artisan.nom_societe}
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Building2 className="text-jarvis-cyan/30" size={24} />
                </div>
              )}
            </div>
            
            <div className="flex-grow min-w-0">
              <h3 className="font-display text-lg uppercase tracking-wider text-jarvis-cyan truncate">
                {artisan.nom_societe}
              </h3>
              <p className="text-jarvis-cyan/60 text-sm truncate">
                {artisan.nom_artisan}
              </p>
              {artisan.metier && (
                <span
                  className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: `${METIER_COLORS[artisan.metier]}15`,
                    border: `1px solid ${METIER_COLORS[artisan.metier]}40`,
                    color: METIER_COLORS[artisan.metier],
                  }}
                >
                  <Wrench size={10} />
                  {METIER_LABELS[artisan.metier]}
                </span>
              )}
            </div>
          </div>
          
          {/* Info */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-jarvis-cyan/70">
              <MapPin size={14} className="text-jarvis-cyan/50 flex-shrink-0" />
              <span className="truncate">
                {artisan.adresse}, {artisan.code_postal} {artisan.ville}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-jarvis-cyan/70">
              <Phone size={14} className="text-jarvis-cyan/50 flex-shrink-0" />
              <span>{artisan.telephone}</span>
            </div>
            
            {artisan.email && (
              <div className="flex items-center gap-2 text-sm text-jarvis-cyan/70">
                <Mail size={14} className="text-jarvis-cyan/50 flex-shrink-0" />
                <span className="truncate">{artisan.email}</span>
              </div>
            )}
          </div>
          
          {/* SIRET & Interventions */}
          <div className="flex items-center gap-3">
            <div className="flex-grow px-3 py-2 bg-jarvis-bg/50 rounded-lg border border-glass-border">
              <span className="text-xs font-mono text-jarvis-cyan/50">SIRET: </span>
              <span className="text-xs font-mono text-jarvis-cyan">{artisan.siret}</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border"
              style={{
                backgroundColor: interventionCount > 0 ? 'rgba(0, 255, 136, 0.08)' : 'rgba(10, 10, 10, 0.5)',
                borderColor: interventionCount > 0 ? 'rgba(0, 255, 136, 0.25)' : 'rgba(0, 255, 255, 0.1)',
              }}
            >
              <ClipboardList size={13} style={{ color: interventionCount > 0 ? '#00FF88' : 'rgba(0, 255, 255, 0.3)' }} />
              <span
                className="text-sm font-bold font-display"
                style={{ color: interventionCount > 0 ? '#00FF88' : 'rgba(0, 255, 255, 0.3)' }}
              >
                {interventionCount}
              </span>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center justify-end gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <IconButton
              icon={Edit}
              variant="primary"
              size="sm"
              onClick={() => onEdit(artisan)}
            />
            <IconButton
              icon={Trash2}
              variant="danger"
              size="sm"
              onClick={() => onDelete(artisan)}
            />
          </div>
        </div>
        
        {/* Bottom Corner Accents */}
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-jarvis-cyan/20 rounded-bl-2xl" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-jarvis-cyan/20 rounded-br-2xl" />
      </div>
    </motion.div>
  );
}
