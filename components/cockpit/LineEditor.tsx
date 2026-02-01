'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Package, List } from 'lucide-react';
import { LigneFacturation, LineType } from '@/types';
import { GlassPanel, HexButton } from '@/components/jarvis';
import { LineItem } from './LineItem';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface LineEditorProps {
  lignes: LigneFacturation[];
  onAddLine: (type: LineType) => void;
  onUpdateLine: (id: string, updates: Partial<LigneFacturation>) => void;
  onRemoveLine: (id: string) => void;
  onReorderLines: (lignes: LigneFacturation[]) => void;
}

export function LineEditor({
  lignes,
  onAddLine,
  onUpdateLine,
  onRemoveLine,
  onReorderLines,
}: LineEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = lignes.findIndex(l => l.id === active.id);
      const newIndex = lignes.findIndex(l => l.id === over.id);
      onReorderLines(arrayMove(lignes, oldIndex, newIndex));
    }
  };

  const mainOeuvreLignes = lignes.filter(l => l.type === 'main_oeuvre');
  const materielLignes = lignes.filter(l => l.type === 'materiel');
  const fraisLignes = lignes.filter(l => l.type === 'frais_relation');

  return (
    <GlassPanel className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-jarvis-cyan/10 border border-jarvis-cyan/30 flex items-center justify-center">
            <List className="text-jarvis-cyan" size={18} />
          </div>
          <h3 className="font-display text-lg uppercase tracking-wider text-jarvis-cyan">
            Lignes de Facturation
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <HexButton
            size="sm"
            icon={Wrench}
            variant="secondary"
            onClick={() => onAddLine('main_oeuvre')}
            hexShape={false}
            className="!bg-jarvis-orange/10 !border-jarvis-orange/30 !text-jarvis-orange hover:!bg-jarvis-orange/20"
          >
            Main d&apos;œuvre
          </HexButton>
          <HexButton
            size="sm"
            icon={Package}
            variant="secondary"
            onClick={() => onAddLine('materiel')}
            hexShape={false}
          >
            Matériel
          </HexButton>
        </div>
      </div>

      {/* Lines List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={lignes.map(l => l.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {lignes.length === 0 ? (
                <motion.div
                  className="py-12 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="text-jarvis-cyan/50">Aucune ligne. Ajoutez des prestations ou du matériel.</p>
                </motion.div>
              ) : (
                lignes.map(ligne => (
                  <LineItem
                    key={ligne.id}
                    ligne={ligne}
                    onChange={updates => onUpdateLine(ligne.id, updates)}
                    onDelete={() => onRemoveLine(ligne.id)}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </SortableContext>
      </DndContext>

      {/* Summary by Type */}
      {lignes.length > 0 && (
        <motion.div
          className="mt-6 pt-6 border-t border-glass-border"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="px-4 py-3 bg-jarvis-orange/5 border border-jarvis-orange/20 rounded-lg">
              <p className="text-xs text-jarvis-orange/70 uppercase mb-1">Main d&apos;œuvre ({mainOeuvreLignes.length})</p>
              <p className="font-mono text-jarvis-orange">
                {mainOeuvreLignes.reduce((sum, l) => sum + l.total_ttc, 0).toFixed(2)} € TTC
              </p>
            </div>
            <div className="px-4 py-3 bg-jarvis-cyan/5 border border-jarvis-cyan/20 rounded-lg">
              <p className="text-xs text-jarvis-cyan/70 uppercase mb-1">Matériel ({materielLignes.length})</p>
              <p className="font-mono text-jarvis-cyan">
                {materielLignes.reduce((sum, l) => sum + l.total_ttc, 0).toFixed(2)} € TTC
              </p>
            </div>
            <div className="px-4 py-3 bg-jarvis-purple/5 border border-jarvis-purple/20 rounded-lg">
              <p className="text-xs text-jarvis-purple/70 uppercase mb-1">Frais ({fraisLignes.length})</p>
              <p className="font-mono text-jarvis-purple">
                {fraisLignes.reduce((sum, l) => sum + l.total_ttc, 0).toFixed(2)} € TTC
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </GlassPanel>
  );
}
