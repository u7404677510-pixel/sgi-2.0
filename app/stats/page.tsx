'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, FileText, Euro, Sparkles, Calendar } from 'lucide-react';
import { useDevisStore } from '@/stores/devisStore';
import { useArtisanStore } from '@/stores/artisanStore';
import { GlassPanel, NeonText, CircleProgress } from '@/components/jarvis';

export default function StatsPage() {
  const { interventions } = useDevisStore();
  const { artisans } = useArtisanStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate stats
  const totalRevenueTTC = interventions.reduce((sum, i) => sum + i.total_global_ttc, 0);
  const totalMainOeuvre = interventions.reduce((sum, i) => sum + i.total_main_oeuvre_ht, 0);
  const totalMateriel = interventions.reduce((sum, i) => sum + i.total_materiel_ht, 0);
  const totalFrais = interventions.reduce((sum, i) => sum + i.total_frais_ht, 0);
  const joelRevenue = totalMateriel + totalFrais;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate percentages
  const totalHT = totalMainOeuvre + totalMateriel + totalFrais;
  const mainOeuvrePercent = totalHT > 0 ? Math.round((totalMainOeuvre / totalHT) * 100) : 0;
  const materielPercent = totalHT > 0 ? Math.round((totalMateriel / totalHT) * 100) : 0;
  const fraisPercent = totalHT > 0 ? Math.round((totalFrais / totalHT) * 100) : 0;

  // Monthly stats (simple)
  const currentMonth = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const thisMonthInterventions = interventions.filter(i => {
    const date = new Date(i.date_creation);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });
  const thisMonthRevenue = thisMonthInterventions.reduce((sum, i) => sum + i.total_global_ttc, 0);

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

  const statCards = [
    {
      icon: FileText,
      label: 'Total Devis',
      value: interventions.length.toString(),
      color: '#00FFFF',
    },
    {
      icon: Users,
      label: 'Artisans',
      value: artisans.length.toString(),
      color: '#FF8C00',
    },
    {
      icon: Euro,
      label: 'CA Total TTC',
      value: formatCurrency(totalRevenueTTC),
      color: '#00FF88',
    },
    {
      icon: TrendingUp,
      label: 'Revenus Joel HT',
      value: formatCurrency(joelRevenue),
      color: '#A78BFA',
    },
  ];

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        className="flex items-center gap-5 mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div 
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(255, 107, 107, 0.1)',
            border: '1px solid rgba(255, 107, 107, 0.25)',
            boxShadow: '0 0 30px rgba(255, 107, 107, 0.15)',
          }}
          whileHover={{ scale: 1.05 }}
        >
          <BarChart3 style={{ color: '#FF6B6B' }} size={28} />
        </motion.div>
        <div>
          <div className="flex items-center gap-3">
            <NeonText as="h1" className="text-2xl font-bold uppercase tracking-wider" color="red">
              Analytics
            </NeonText>
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles size={16} style={{ color: 'rgba(255, 107, 107, 0.5)' }} />
            </motion.div>
          </div>
          <p style={{ color: 'rgba(0, 255, 255, 0.5)', fontSize: '13px' }}>
            Statistiques et performances
          </p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
            >
              <div 
                className="p-5 rounded-xl"
                style={{
                  backgroundColor: 'rgba(10, 10, 10, 0.8)',
                  border: `1px solid ${stat.color}20`,
                }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: `${stat.color}10`,
                      border: `1px solid ${stat.color}25`,
                    }}
                  >
                    <Icon style={{ color: stat.color }} size={18} />
                  </div>
                  <span 
                    className="text-[10px] uppercase"
                    style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}
                  >
                    {stat.label}
                  </span>
                </div>
                <p 
                  className="font-display text-2xl font-bold"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <GlassPanel className="p-6">
            <h3 
              className="font-display text-sm uppercase mb-6"
              style={{ color: '#00FFFF', letterSpacing: '0.15em' }}
            >
              Répartition du CA
            </h3>
            
            <div className="flex justify-around items-center mb-8">
              <div className="text-center">
                <CircleProgress progress={mainOeuvrePercent} size={90} color="orange">
                  <span className="text-sm font-mono" style={{ color: '#FF8C00' }}>
                    {mainOeuvrePercent}%
                  </span>
                </CircleProgress>
                <p className="text-xs mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                  Main d&apos;œuvre
                </p>
              </div>
              <div className="text-center">
                <CircleProgress progress={materielPercent} size={90} color="cyan">
                  <span className="text-sm font-mono" style={{ color: '#00FFFF' }}>
                    {materielPercent}%
                  </span>
                </CircleProgress>
                <p className="text-xs mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                  Matériel
                </p>
              </div>
              <div className="text-center">
                <CircleProgress progress={fraisPercent} size={90} color="green">
                  <span className="text-sm font-mono" style={{ color: '#00FF88' }}>
                    {fraisPercent}%
                  </span>
                </CircleProgress>
                <p className="text-xs mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                  Commission
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '13px' }}>
                  Main d&apos;œuvre (Artisans)
                </span>
                <span className="font-mono" style={{ color: '#FF8C00' }}>
                  {formatCurrency(totalMainOeuvre)} HT
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '13px' }}>
                  Matériel (Joel)
                </span>
                <span className="font-mono" style={{ color: '#00FFFF' }}>
                  {formatCurrency(totalMateriel)} HT
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span style={{ color: 'rgba(0, 255, 255, 0.6)', fontSize: '13px' }}>
                  Commission 30% (Joel)
                </span>
                <span className="font-mono" style={{ color: '#00FF88' }}>
                  {formatCurrency(totalFrais)} HT
                </span>
              </div>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Monthly Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <GlassPanel className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <Calendar size={18} style={{ color: 'rgba(0, 255, 255, 0.5)' }} />
              <h3 
                className="font-display text-sm uppercase"
                style={{ color: '#00FFFF', letterSpacing: '0.15em' }}
              >
                {currentMonth}
              </h3>
            </div>

            <div 
              className="p-5 rounded-xl mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.08) 0%, rgba(0, 255, 255, 0.05) 100%)',
                border: '1px solid rgba(0, 255, 136, 0.2)',
              }}
            >
              <p 
                className="text-xs uppercase mb-2"
                style={{ color: 'rgba(0, 255, 255, 0.5)', letterSpacing: '0.1em' }}
              >
                Chiffre d&apos;affaires du mois
              </p>
              <p 
                className="font-display text-3xl font-bold"
                style={{ 
                  color: '#00FF88',
                  textShadow: '0 0 20px rgba(0, 255, 136, 0.4)',
                }}
              >
                {formatCurrency(thisMonthRevenue)}
              </p>
              <p className="text-sm mt-2" style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
                {thisMonthInterventions.length} intervention{thisMonthInterventions.length > 1 ? 's' : ''}
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div 
                className="p-4 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 140, 0, 0.05)',
                  border: '1px solid rgba(255, 140, 0, 0.15)',
                }}
              >
                <p 
                  className="text-[10px] uppercase mb-1"
                  style={{ color: 'rgba(255, 140, 0, 0.6)', letterSpacing: '0.1em' }}
                >
                  Avg. par devis
                </p>
                <p className="font-mono text-lg" style={{ color: '#FF8C00' }}>
                  {interventions.length > 0 
                    ? formatCurrency(totalRevenueTTC / interventions.length)
                    : '0 €'
                  }
                </p>
              </div>
              <div 
                className="p-4 rounded-xl"
                style={{
                  backgroundColor: 'rgba(167, 139, 250, 0.05)',
                  border: '1px solid rgba(167, 139, 250, 0.15)',
                }}
              >
                <p 
                  className="text-[10px] uppercase mb-1"
                  style={{ color: 'rgba(167, 139, 250, 0.6)', letterSpacing: '0.1em' }}
                >
                  Marge Joel
                </p>
                <p className="font-mono text-lg" style={{ color: '#A78BFA' }}>
                  {totalHT > 0 
                    ? `${Math.round((joelRevenue / totalHT) * 100)}%`
                    : '0%'
                  }
                </p>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>

      {/* Empty State */}
      {interventions.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <div 
            className="p-8 rounded-xl text-center"
            style={{
              backgroundColor: 'rgba(0, 255, 255, 0.03)',
              border: '1px solid rgba(0, 255, 255, 0.1)',
            }}
          >
            <BarChart3 size={48} style={{ color: 'rgba(0, 255, 255, 0.2)' }} className="mx-auto mb-4" />
            <p style={{ color: 'rgba(0, 255, 255, 0.5)' }}>
              Créez vos premiers devis pour voir les statistiques
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
