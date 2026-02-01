'use client';

import { motion } from 'framer-motion';
import { GripVertical, Trash2, Wrench, Package, Handshake } from 'lucide-react';
import { LigneFacturation, LineType, LINE_TYPE_LABELS, TVA_RATES } from '@/types';
import { IconButton } from '@/components/jarvis';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface LineItemProps {
  ligne: LigneFacturation;
  onChange: (updates: Partial<LigneFacturation>) => void;
  onDelete: () => void;
  isDragging?: boolean;
}

const TYPE_ICONS: Record<LineType, typeof Wrench> = {
  main_oeuvre: Wrench,
  materiel: Package,
  frais_relation: Handshake,
};

const TYPE_COLORS: Record<LineType, string> = {
  main_oeuvre: 'jarvis-orange',
  materiel: 'jarvis-cyan',
  frais_relation: 'jarvis-purple',
};

export function LineItem({ ligne, onChange, onDelete, isDragging }: LineItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: ligne.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = TYPE_ICONS[ligne.type];
  const colorClass = TYPE_COLORS[ligne.type];
  const isEditable = ligne.type !== 'frais_relation';

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      className={`
        relative bg-jarvis-bg/50 border border-glass-border rounded-xl p-4
        ${isDragging ? 'opacity-50 shadow-jarvis' : ''}
        ${ligne.type === 'frais_relation' ? 'bg-jarvis-purple/5 border-jarvis-purple/20' : ''}
      `}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
    >
      <div className="flex items-start gap-4">
        {/* Drag Handle */}
        <button
          className="mt-2 cursor-grab active:cursor-grabbing text-jarvis-cyan/30 hover:text-jarvis-cyan/50"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={20} />
        </button>

        {/* Type Icon */}
        <div className={`
          w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center
          bg-${colorClass}/10 border border-${colorClass}/30
        `}>
          <Icon className={`text-${colorClass}`} size={18} />
        </div>

        {/* Content */}
        <div className="flex-grow space-y-3">
          {/* Type Label & Description */}
          <div className="flex items-center gap-3">
            <span className={`text-xs font-display uppercase tracking-wider text-${colorClass}`}>
              {LINE_TYPE_LABELS[ligne.type]}
            </span>
          </div>

          {/* Description */}
          <input
            type="text"
            value={ligne.description}
            onChange={e => onChange({ description: e.target.value })}
            className="input-jarvis text-sm"
            placeholder="Description..."
            disabled={!isEditable}
          />

          {/* Quantity, Price, TVA */}
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-jarvis-cyan/40 uppercase">Qté</label>
              <input
                type="number"
                min="1"
                step="1"
                value={ligne.quantite}
                onChange={e => onChange({ quantite: parseFloat(e.target.value) || 1 })}
                className="input-jarvis text-sm text-center"
                disabled={!isEditable}
              />
            </div>
            <div>
              <label className="text-xs text-jarvis-cyan/40 uppercase">Prix U. (€)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={ligne.prix_unitaire}
                onChange={e => onChange({ prix_unitaire: parseFloat(e.target.value) || 0 })}
                className={`input-jarvis text-sm text-right ${!isEditable ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={!isEditable}
              />
            </div>
            <div>
              <label className="text-xs text-jarvis-cyan/40 uppercase">TVA (%)</label>
              <select
                value={ligne.tva}
                onChange={e => onChange({ tva: parseFloat(e.target.value) })}
                className={`input-jarvis text-sm ${!isEditable ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={!isEditable}
              >
                {TVA_RATES.map(rate => (
                  <option key={rate} value={rate}>{rate}%</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-jarvis-cyan/40 uppercase">Total TTC</label>
              <div className="input-jarvis text-sm text-right font-mono bg-jarvis-bg/30">
                {ligne.total_ttc.toFixed(2)} €
              </div>
            </div>
          </div>
          
          {/* Info for auto-calculated frais */}
          {ligne.type === 'frais_relation' && (
            <p className="text-xs text-jarvis-purple/60 mt-2 italic">
              Calculé automatiquement : 30% du total main d&apos;œuvre HT
            </p>
          )}
        </div>

        {/* Delete Button */}
        {isEditable && (
          <IconButton
            icon={Trash2}
            variant="danger"
            size="sm"
            onClick={onDelete}
            className="mt-2"
          />
        )}
      </div>

      {/* Type Indicator Line */}
      <div className={`absolute left-0 top-4 bottom-4 w-1 rounded-full bg-${colorClass}/50`} />
    </motion.div>
  );
}
