'use client';

import { motion } from 'framer-motion';
import { Calculator as CalcIcon, TrendingUp, FileText, Download, Sparkles, ChevronRight } from 'lucide-react';
import { GlassPanel, HexButton, CircleProgress } from '@/components/jarvis';

interface CalculatorProps {
  totals: {
    total_main_oeuvre_ht: number;
    total_materiel_ht: number;
    total_frais_ht: number;
    total_global_ht: number;
    total_global_ttc: number;
  };
  onGeneratePDF: () => void;
  onSave: () => void;
  isValid: boolean;
  isSaving: boolean;
}

export function Calculator({
  totals,
  onGeneratePDF,
  onSave,
  isValid,
  isSaving,
}: CalculatorProps) {
  const { total_main_oeuvre_ht, total_materiel_ht, total_frais_ht, total_global_ht, total_global_ttc } = totals;

  const totalForPercentage = total_global_ht || 1;
  const mainOeuvrePercent = Math.round((total_main_oeuvre_ht / totalForPercentage) * 100);
  const materielPercent = Math.round((total_materiel_ht / totalForPercentage) * 100);
  const fraisPercent = Math.round((total_frais_ht / totalForPercentage) * 100);

  return (
    <GlassPanel className="p-6" glow>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <motion.div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid rgba(0, 255, 136, 0.25)',
            boxShadow: '0 0 20px rgba(0, 255, 136, 0.1)',
          }}
          whileHover={{ scale: 1.05 }}
        >
          <CalcIcon style={{ color: '#00FF88' }} size={22} />
        </motion.div>
        <div>
          <h3 
            className="font-display text-sm uppercase"
            style={{ color: '#00FF88', letterSpacing: '0.15em' }}
          >
            Récapitulatif
          </h3>
          <p style={{ color: 'rgba(0, 255, 255, 0.4)', fontSize: '11px' }}>
            Synthèse financière
          </p>
        </div>
      </div>

      {/* Visual Breakdown - Enhanced */}
      <div 
        className="flex justify-around py-5 px-4 rounded-xl mb-6"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(0, 255, 255, 0.08)',
        }}
      >
        <div className="text-center">
          <CircleProgress progress={mainOeuvrePercent} size={65} color="orange">
            <span className="text-[11px] font-mono" style={{ color: '#FF8C00' }}>{mainOeuvrePercent}%</span>
          </CircleProgress>
          <p className="text-[10px] mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>Artisan</p>
        </div>
        <div className="text-center">
          <CircleProgress progress={materielPercent} size={65} color="cyan">
            <span className="text-[11px] font-mono" style={{ color: '#00FFFF' }}>{materielPercent}%</span>
          </CircleProgress>
          <p className="text-[10px] mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>Matériel</p>
        </div>
        <div className="text-center">
          <CircleProgress progress={fraisPercent} size={65} color="green">
            <span className="text-[11px] font-mono" style={{ color: '#00FF88' }}>{fraisPercent}%</span>
          </CircleProgress>
          <p className="text-[10px] mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>Frais</p>
        </div>
      </div>

      {/* Detailed Breakdown - Premium */}
      <div className="space-y-2 mb-6">
        <div 
          className="flex items-center justify-between py-3 px-4 rounded-lg transition-all hover:bg-opacity-10"
          style={{ backgroundColor: 'rgba(255, 140, 0, 0.05)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#FF8C00' }} />
            <span className="text-sm" style={{ color: 'rgba(0, 255, 255, 0.7)' }}>Main d&apos;œuvre</span>
          </div>
          <span className="font-mono text-sm" style={{ color: '#FF8C00' }}>
            {total_main_oeuvre_ht.toFixed(2)} €
          </span>
        </div>
        <div 
          className="flex items-center justify-between py-3 px-4 rounded-lg"
          style={{ backgroundColor: 'rgba(0, 255, 255, 0.05)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00FFFF' }} />
            <span className="text-sm" style={{ color: 'rgba(0, 255, 255, 0.7)' }}>Matériel</span>
          </div>
          <span className="font-mono text-sm" style={{ color: '#00FFFF' }}>
            {total_materiel_ht.toFixed(2)} €
          </span>
        </div>
        <div 
          className="flex items-center justify-between py-3 px-4 rounded-lg"
          style={{ backgroundColor: 'rgba(0, 255, 136, 0.05)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00FF88' }} />
            <span className="text-sm" style={{ color: 'rgba(0, 255, 255, 0.7)' }}>Frais de mise en relation</span>
          </div>
          <span className="font-mono text-sm" style={{ color: '#00FF88' }}>
            {total_frais_ht.toFixed(2)} €
          </span>
        </div>
      </div>

      {/* Totals - Premium */}
      <div 
        className="rounded-xl p-5 mb-6"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.08) 0%, rgba(0, 255, 255, 0.05) 100%)',
          border: '1px solid rgba(0, 255, 136, 0.2)',
        }}
      >
        <div className="flex items-center justify-between mb-3 pb-3" style={{ borderBottom: '1px solid rgba(0, 255, 255, 0.1)' }}>
          <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '13px' }}>Total HT</span>
          <span className="font-mono text-lg" style={{ color: '#00FFFF' }}>
            {total_global_ht.toFixed(2)} €
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={14} style={{ color: '#00FF88' }} />
            <span 
              className="font-display uppercase"
              style={{ color: '#00FF88', letterSpacing: '0.1em', fontSize: '12px' }}
            >
              Total TTC
            </span>
          </div>
          <motion.span
            className="font-display text-2xl font-bold"
            style={{ 
              color: '#00FF88',
              textShadow: '0 0 20px rgba(0, 255, 136, 0.5)',
            }}
            key={total_global_ttc}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
          >
            {total_global_ttc.toFixed(2)} €
          </motion.span>
        </div>
      </div>

      {/* Revenue Split Info - Enhanced */}
      <div 
        className="p-4 rounded-xl mb-6"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(0, 255, 255, 0.08)',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={14} style={{ color: 'rgba(0, 255, 255, 0.5)' }} />
          <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '11px', letterSpacing: '0.1em' }} className="uppercase">
            Répartition
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronRight size={12} style={{ color: '#FF8C00' }} />
              <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '12px' }}>Artisan reçoit</span>
            </div>
            <span className="font-mono text-sm" style={{ color: '#FF8C00' }}>
              {total_main_oeuvre_ht.toFixed(2)} €
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronRight size={12} style={{ color: '#00FFFF' }} />
              <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '12px' }}>Joel reçoit</span>
            </div>
            <span className="font-mono text-sm" style={{ color: '#00FFFF' }}>
              {(total_materiel_ht + total_frais_ht).toFixed(2)} €
            </span>
          </div>
        </div>
      </div>

      {/* Actions - Enhanced */}
      <div className="space-y-3">
        <HexButton
          className="w-full"
          onClick={onSave}
          loading={isSaving}
          disabled={!isValid}
          hexShape={false}
        >
          Sauvegarder le devis
        </HexButton>
        
        <HexButton
          className="w-full"
          variant="success"
          icon={Download}
          onClick={onGeneratePDF}
          disabled={!isValid}
          hexShape={false}
        >
          Générer les 4 PDFs
        </HexButton>
      </div>

      {/* PDF Info - Enhanced */}
      <div 
        className="mt-5 p-4 rounded-xl"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          border: '1px solid rgba(0, 255, 255, 0.05)',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <FileText size={12} style={{ color: 'rgba(0, 255, 255, 0.4)' }} />
          <span style={{ color: 'rgba(0, 255, 255, 0.4)', fontSize: '10px', letterSpacing: '0.1em' }} className="uppercase">
            Documents générés
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            'Devis Global',
            'Facture Artisan',
            'Facture Matériel',
            'Facture Commission',
          ].map((doc, i) => (
            <div 
              key={doc}
              className="flex items-center gap-2 px-2 py-1.5 rounded"
              style={{ backgroundColor: 'rgba(0, 255, 255, 0.03)' }}
            >
              <div 
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: ['#FF8C00', '#00FFFF', '#00FF88', '#A78BFA'][i] }}
              />
              <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '10px' }}>{doc}</span>
            </div>
          ))}
        </div>
      </div>
    </GlassPanel>
  );
}
