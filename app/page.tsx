'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Users, FileText, Database, BarChart3, Zap } from 'lucide-react';

const navItems = [
  { 
    href: '/cockpit', 
    icon: FileText, 
    label: 'COCKPIT',
    subtitle: 'Créer un devis',
    color: '#FF8C00',
    glowColor: 'rgba(255, 140, 0, 0.4)',
  },
  { 
    href: '/artisans', 
    icon: Users, 
    label: 'ARTISANS',
    subtitle: 'Base de données',
    color: '#00FFFF',
    glowColor: 'rgba(0, 255, 255, 0.4)',
  },
  { 
    href: '/database', 
    icon: Database, 
    label: 'DATABASE',
    subtitle: 'Devis sauvegardés',
    color: '#00FF88',
    glowColor: 'rgba(0, 255, 136, 0.4)',
  },
  { 
    href: '/stats', 
    icon: BarChart3, 
    label: 'ANALYTICS',
    subtitle: 'Statistiques',
    color: '#A78BFA',
    glowColor: 'rgba(167, 139, 250, 0.4)',
  },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: '#030303' }}>
      
      {/* Animated Background - Violet Theme */}
      <div className="absolute inset-0">
        {/* Grid pattern - violet */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(167, 139, 250, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(167, 139, 250, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        
        {/* Radial gradient overlay */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 30% 50%, rgba(167, 139, 250, 0.08) 0%, transparent 50%), radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.8) 100%)',
          }}
        />
        
        {/* Animated particles - violet */}
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              backgroundColor: 'rgba(167, 139, 250, 0.4)',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Left Side - Harmonized Violet Section */}
      <motion.div 
        className="fixed left-0 top-0 bottom-0 w-[40%] flex flex-col items-center justify-center z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        {/* Vertical Arc Lines - Violet */}
        <div className="absolute right-0 top-0 bottom-0 pointer-events-none">
          <svg 
            width="120" 
            height="100%" 
            viewBox="0 0 120 100"
            preserveAspectRatio="none"
          >
            {/* Main Arc - violet */}
            <motion.path
              d="M 10 0 Q 80 50 10 100"
              stroke="rgba(167, 139, 250, 0.4)"
              strokeWidth="2"
              fill="none"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            />
            
            {/* Animated dashed arc - violet */}
            <motion.path
              d="M 40 0 Q 110 50 40 100"
              stroke="rgba(167, 139, 250, 0.25)"
              strokeWidth="1.5"
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="10 8"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: -100 }}
              transition={{ 
                duration: 4, 
                repeat: Infinity, 
                ease: 'linear' 
              }}
            />
          </svg>
        </div>

        {/* Content Container - Centered, shifted left */}
        <div className="relative flex flex-col items-center text-center pl-8 pr-24">
          
          {/* JARVIS Logo with Rings */}
          <motion.div
            className="relative mb-10 w-28 h-28 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            {/* Outer rotating ring - centered */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            >
              <svg width="200" height="200" viewBox="0 0 200 200" className="absolute">
                <circle
                  cx="100"
                  cy="100"
                  r="95"
                  fill="none"
                  stroke="rgba(167, 139, 250, 0.15)"
                  strokeWidth="1"
                  strokeDasharray="8 12"
                />
              </svg>
            </motion.div>
            
            {/* Middle pulsing ring - centered */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg width="160" height="160" viewBox="0 0 160 160" className="absolute">
                <circle
                  cx="80"
                  cy="80"
                  r="75"
                  fill="none"
                  stroke="rgba(167, 139, 250, 0.25)"
                  strokeWidth="1.5"
                />
              </svg>
            </motion.div>
            
            {/* Inner glowing ring with ticks - centered */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <svg width="130" height="130" viewBox="0 0 130 130" className="absolute">
                <circle
                  cx="65"
                  cy="65"
                  r="60"
                  fill="none"
                  stroke="rgba(167, 139, 250, 0.35)"
                  strokeWidth="2"
                  strokeDasharray="20 10 5 10"
                />
                {/* Tick marks */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const angle = (i * 45 * Math.PI) / 180;
                  const x1 = 65 + 52 * Math.cos(angle);
                  const y1 = 65 + 52 * Math.sin(angle);
                  const x2 = 65 + 60 * Math.cos(angle);
                  const y2 = 65 + 60 * Math.sin(angle);
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="rgba(167, 139, 250, 0.5)"
                      strokeWidth="2"
                    />
                  );
                })}
              </svg>
            </motion.div>
            
            {/* Neon glow backdrop - centered */}
            <motion.div
              className="absolute w-28 h-28 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(167, 139, 250, 0.3) 0%, transparent 70%)',
                filter: 'blur(25px)',
              }}
              animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.15, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            
            {/* Logo container - centered */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Glow effect behind */}
              <div 
                className="absolute w-16 h-16 rounded-full"
                style={{
                  background: 'radial-gradient(circle, rgba(167, 139, 250, 0.6) 0%, transparent 70%)',
                  filter: 'blur(15px)',
                }}
              />
              {/* Logo - invert white to black, then screen blend makes black transparent */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/joel-logo.png"
                alt="Joel Systems"
                width={80}
                height={80}
                className="w-20 h-20 object-contain relative"
                style={{
                  filter: 'invert(1) hue-rotate(180deg)',
                  mixBlendMode: 'screen',
                }}
              />
              
              {/* Scan line effect */}
              <motion.div
                className="absolute inset-0 overflow-hidden rounded-full pointer-events-none"
                style={{ mixBlendMode: 'overlay' }}
              >
                <motion.div
                  className="absolute inset-x-0 h-1"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(167, 139, 250, 0.6), transparent)',
                  }}
                  animate={{ top: ['-10%', '110%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            <span 
              style={{ 
                color: '#A78BFA',
                textShadow: '0 0 40px rgba(167, 139, 250, 0.6), 0 0 80px rgba(167, 139, 250, 0.3)'
              }}
            >
              Joël
            </span>
            <br />
            <span 
              style={{ 
                color: '#C4B5FD',
                textShadow: '0 0 30px rgba(196, 181, 253, 0.5), 0 0 60px rgba(196, 181, 253, 0.3)'
              }}
            >
              SGI 2.0
            </span>
          </motion.h1>
          
          {/* Subtitle */}
          <motion.p
            className="mt-6 text-sm md:text-base tracking-widest uppercase"
            style={{ color: 'rgba(167, 139, 250, 0.5)', letterSpacing: '0.25em' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            Système de Gestion des Interventions
          </motion.p>
          
          {/* Status indicator */}
          <motion.div
            className="mt-8 flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <div className="relative">
              <motion.div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#A78BFA' }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div 
                className="absolute inset-0 w-2 h-2 rounded-full"
                style={{ backgroundColor: '#A78BFA' }}
                animate={{ scale: [1, 2.5, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
            <motion.span
              className="text-[11px] font-mono tracking-[0.3em] uppercase"
              style={{ color: 'rgba(167, 139, 250, 0.6)' }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              System Online
            </motion.span>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content - Right Side */}
      <div className="absolute top-0 bottom-0 left-[42%] right-0 flex items-center">
        {/* Navigation Grid */}
        <motion.div 
          className="flex flex-col gap-4 w-full"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          {navItems.map((item, index) => {
            const Icon = item.icon;
            
            return (
              <motion.button
                key={item.href}
                onClick={() => router.push(item.href)}
                className="group relative w-full"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + index * 0.15 }}
                whileHover={{ x: 5 }}
                whileTap={{ scale: 0.99 }}
              >
                {/* Card - extends to edge with fade */}
                <div 
                  className="relative flex items-center gap-4 px-6 py-4 overflow-hidden transition-all duration-300"
                  style={{
                    background: `linear-gradient(90deg, #0a0a0a 0%, #0a0a0a 60%, transparent 100%)`,
                    borderTop: `1px solid ${item.color}20`,
                    borderBottom: `1px solid ${item.color}20`,
                    borderLeft: `1px solid ${item.color}30`,
                    borderRadius: '12px 0 0 12px',
                  }}
                >
                  {/* Hover glow */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, ${item.color}15 0%, ${item.color}08 50%, transparent 100%)`,
                    }}
                  />
                  
                  {/* Left accent bar */}
                  <div 
                    className="absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 group-hover:w-1.5"
                    style={{ 
                      backgroundColor: item.color,
                      boxShadow: `0 0 20px ${item.color}80`,
                    }}
                  />
                  
                  {/* Icon container */}
                  <div 
                    className="relative w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110 flex-shrink-0"
                    style={{
                      backgroundColor: `${item.color}15`,
                      border: `1px solid ${item.color}30`,
                    }}
                  >
                    <Icon size={22} style={{ color: item.color }} />
                  </div>
                  
                  {/* Text */}
                  <p 
                    className="relative flex-shrink-0 font-display text-sm font-semibold tracking-wider transition-all duration-300"
                    style={{ color: item.color }}
                  >
                    {item.label}
                  </p>
                  
                  {/* Extended line that fades */}
                  <div 
                    className="flex-1 h-[1px] ml-6"
                    style={{
                      background: `linear-gradient(90deg, ${item.color}60 0%, ${item.color}30 30%, transparent 100%)`,
                    }}
                  />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Corner Decorations */}
      <CornerDecoration position="top-left" />
      <CornerDecoration position="top-right" />
      <CornerDecoration position="bottom-left" />
      <CornerDecoration position="bottom-right" />

      {/* Bottom Status Bar - Violet Theme */}
      <motion.div
        className="fixed bottom-6 right-8 z-30"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <div 
          className="flex items-center gap-5 px-6 py-2.5 rounded-full"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.9)',
            border: '1px solid rgba(167, 139, 250, 0.2)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div className="flex items-center gap-2">
            <div className="relative">
              <motion.div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#A78BFA' }}
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div 
                className="absolute inset-0 w-2 h-2 rounded-full"
                style={{ backgroundColor: '#A78BFA' }}
                animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
            <span 
              className="text-[10px] font-mono tracking-widest uppercase"
              style={{ color: 'rgba(167, 139, 250, 0.7)' }}
            >
              Actif
            </span>
          </div>
          
          <div style={{ width: '1px', height: '14px', backgroundColor: 'rgba(167, 139, 250, 0.2)' }} />
          
          <div className="flex items-center gap-2">
            <Zap size={11} style={{ color: 'rgba(167, 139, 250, 0.5)' }} />
            <span 
              className="text-[10px] font-mono tracking-wider"
              style={{ color: 'rgba(167, 139, 250, 0.5)' }}
            >
              Joel Systems
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CornerDecoration({ position }: { position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) {
  const transforms = {
    'top-left': '',
    'top-right': 'scaleX(-1)',
    'bottom-left': 'scaleY(-1)',
    'bottom-right': 'scale(-1)',
  };
  
  const positions = {
    'top-left': { top: 16, left: 16 },
    'top-right': { top: 16, right: 16 },
    'bottom-left': { bottom: 16, left: 16 },
    'bottom-right': { bottom: 16, right: 16 },
  };

  return (
    <motion.div
      className="fixed pointer-events-none z-30"
      style={{ 
        ...positions[position],
        transform: transforms[position],
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
    >
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
        <motion.path
          d="M0 25 L0 0 L25 0"
          stroke="rgba(167, 139, 250, 0.3)"
          strokeWidth="2"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        />
        <motion.circle 
          cx="0" 
          cy="0" 
          r="2" 
          fill="rgba(167, 139, 250, 0.4)"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.6 }}
        />
      </svg>
    </motion.div>
  );
}
