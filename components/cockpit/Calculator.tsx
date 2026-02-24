'use client';

import { motion } from 'framer-motion';
import { Calculator as CalcIcon, TrendingUp, FileText, Download, Sparkles, ChevronRight, Percent } from 'lucide-react';
import { GlassPanel, HexButton, CircleProgress } from '@/components/jarvis';

interface CalculatorProps {
  totals: {
    total_main_oeuvre_ht: number;
    total_materiel_ht: number;
    total_frais_ht: number;
    total_global_ht: number;
    total_global_ttc: number;
    commission_ht: number;
    commission_ttc: number;
  };
  onGeneratePDF: () => void;
  onSave: () => void;
  onCommissionChange: (amount: number) => void;
  onNewDevis?: () => void;
  isValid: boolean;
  isSaving: boolean;
  isEdit?: boolean;
}

export function Calculator({
  totals,
  onGeneratePDF,
  onSave,
  onCommissionChange,
  onNewDevis,
  isValid,
  isSaving,
  isEdit = false,
}: CalculatorProps) {
  const { total_main_oeuvre_ht, total_materiel_ht, commission_ht, commission_ttc } = totals;
  
  // Calcul des TTC
  const total_main_oeuvre_ttc = Math.round(total_main_oeuvre_ht * 1.20 * 100) / 100;
  const total_materiel_ttc = Math.round(total_materiel_ht * 1.20 * 100) / 100;
  
  // Total client = main d'oeuvre + materiel (sans commission)
  const total_client_ht = total_main_oeuvre_ht + total_materiel_ht;
  const total_client_ttc = total_main_oeuvre_ttc + total_materiel_ttc;

  const totalForPercentage = total_client_ttc || 1;
  const mainOeuvrePercent = Math.round((total_main_oeuvre_ttc / totalForPercentage) * 100);
  const materielPercent = Math.round((total_materiel_ttc / totalForPercentage) * 100);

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
      </div>

      {/* Detailed Breakdown - Client visible */}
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
            {total_main_oeuvre_ttc.toFixed(2)} € TTC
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
            {total_materiel_ttc.toFixed(2)} € TTC
          </span>
        </div>
      </div>

      {/* Total Client - Premium */}
      <div 
        className="rounded-xl p-5 mb-6"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.08) 0%, rgba(0, 255, 255, 0.05) 100%)',
          border: '1px solid rgba(0, 255, 136, 0.2)',
        }}
      >
        <div className="flex items-center justify-between mb-3 pb-3" style={{ borderBottom: '1px solid rgba(0, 255, 255, 0.1)' }}>
          <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '13px' }}>Total Client HT</span>
          <span className="font-mono text-lg" style={{ color: '#00FFFF' }}>
            {total_client_ht.toFixed(2)} €
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={14} style={{ color: '#00FF88' }} />
            <span 
              className="font-display uppercase"
              style={{ color: '#00FF88', letterSpacing: '0.1em', fontSize: '12px' }}
            >
              Total Client TTC
            </span>
          </div>
          <motion.span
            className="font-display text-2xl font-bold"
            style={{ 
              color: '#00FF88',
              textShadow: '0 0 20px rgba(0, 255, 136, 0.5)',
            }}
            key={total_client_ttc}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
          >
            {total_client_ttc.toFixed(2)} €
          </motion.span>
        </div>
      </div>

      {/* Commission Input - Internal */}
      <div 
        className="rounded-xl p-4 mb-6"
        style={{
          backgroundColor: 'rgba(167, 139, 250, 0.08)',
          border: '1px solid rgba(167, 139, 250, 0.25)',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Percent size={14} style={{ color: '#A78BFA' }} />
          <span style={{ color: '#A78BFA', fontSize: '11px', letterSpacing: '0.1em' }} className="uppercase">
            Commission (interne)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <input
              type="number"
              min="0"
              step="0.01"
              value={commission_ttc || ''}
              onChange={(e) => onCommissionChange(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              className="w-full px-4 py-3 rounded-lg font-mono text-right pr-14"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(167, 139, 250, 0.3)',
                color: '#A78BFA',
                outline: 'none',
              }}
            />
            <span 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
              style={{ color: 'rgba(167, 139, 250, 0.5)' }}
            >
              € TTC
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(167, 139, 250, 0.15)' }}>
          <span style={{ color: 'rgba(167, 139, 250, 0.6)', fontSize: '12px' }}>Commission HT</span>
          <span className="font-mono text-sm" style={{ color: '#A78BFA' }}>
            {commission_ht.toFixed(2)} €
          </span>
        </div>
        <p style={{ color: 'rgba(167, 139, 250, 0.4)', fontSize: '10px', marginTop: '8px' }}>
          Non visible sur les documents clients
        </p>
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
            Répartition interne (TTC)
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronRight size={12} style={{ color: '#FF8C00' }} />
              <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '12px' }}>Artisan reçoit</span>
            </div>
            <span className="font-mono text-sm" style={{ color: '#FF8C00' }}>
              {(total_main_oeuvre_ttc - commission_ttc).toFixed(2)} € TTC
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChevronRight size={12} style={{ color: '#00FFFF' }} />
              <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '12px' }}>Joel reçoit</span>
            </div>
            <span className="font-mono text-sm" style={{ color: '#00FFFF' }}>
              {(total_materiel_ttc + commission_ttc).toFixed(2)} € TTC
            </span>
          </div>
        </div>
      </div>

      {/* Actions - Enhanced */}
      <div className="space-y-3">
        {isEdit && (
          <div 
            className="px-3 py-2 rounded-lg mb-2 text-center"
            style={{
              backgroundColor: 'rgba(255, 140, 0, 0.1)',
              border: '1px solid rgba(255, 140, 0, 0.3)',
            }}
          >
            <span style={{ color: '#FF8C00', fontSize: '12px', fontWeight: 500 }}>
              Mode Modification
            </span>
          </div>
        )}
        
        <HexButton
          className="w-full"
          onClick={onSave}
          loading={isSaving}
          disabled={!isValid}
          hexShape={false}
        >
          {isEdit ? 'Mettre à jour' : 'Sauvegarder le devis'}
        </HexButton>
        
        {isEdit && onNewDevis && (
          <HexButton
            className="w-full"
            variant="secondary"
            onClick={onNewDevis}
            hexShape={false}
          >
            Nouveau devis
          </HexButton>
        )}
        
        <HexButton
          className="w-full"
          variant="success"
          icon={Download}
          onClick={onGeneratePDF}
          disabled={!isValid}
          hexShape={false}
        >
          Générer les PDFs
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
            { name: 'Devis Global', color: '#FF8C00', note: 'Client' },
            { name: 'Facture Artisan', color: '#00FFFF', note: 'Client' },
            { name: 'Facture Matériel', color: '#00FF88', note: 'Client' },
            { name: 'Facture Commission', color: '#A78BFA', note: 'Interne' },
          ].map((doc) => (
            <div 
              key={doc.name}
              className="flex items-center gap-2 px-2 py-1.5 rounded"
              style={{ backgroundColor: 'rgba(0, 255, 255, 0.03)' }}
            >
              <div 
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: doc.color }}
              />
              <span style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '10px' }}>{doc.name}</span>
            </div>
          ))}
        </div>
      </div>
    </GlassPanel>
  );
}
