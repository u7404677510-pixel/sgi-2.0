'use client';

import { motion } from 'framer-motion';
import { ReactNode, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CircularNav } from './CircularNav';
import { useUIStore } from '@/stores/uiStore';

interface JarvisLayoutProps {
  children: ReactNode;
}

export function JarvisLayout({ children }: JarvisLayoutProps) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const { isInitialAnimationComplete, setInitialAnimationComplete } = useUIStore();

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      setInitialAnimationComplete();
    }, 1500);
    return () => clearTimeout(timer);
  }, [setInitialAnimationComplete]);

  if (!mounted) return null;

  if (isHomePage) {
    return <>{children}</>;
  }

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: '#030303' }}>
      {/* Grid Pattern Background */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 255, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 255, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial Gradient Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.6) 100%)',
        }}
      />

      {/* Background Rings - Subtle */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none opacity-40">
        {/* Outer Ring */}
        <motion.div
          className="absolute rounded-full"
          style={{ 
            width: 900, 
            height: 900,
            border: '1px solid rgba(0, 255, 255, 0.05)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: 360 }}
          transition={{ 
            scale: { duration: 1 },
            rotate: { duration: 180, repeat: Infinity, ease: 'linear' }
          }}
        />

        {/* Middle Ring */}
        <motion.div
          className="absolute rounded-full"
          style={{ 
            width: 700, 
            height: 700,
            border: '1px dashed rgba(0, 255, 255, 0.06)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: -360 }}
          transition={{ 
            scale: { duration: 1, delay: 0.2 },
            rotate: { duration: 120, repeat: Infinity, ease: 'linear' }
          }}
        />

        {/* Inner Ring with conic gradient */}
        <motion.div
          className="absolute rounded-full"
          style={{ 
            width: 500, 
            height: 500,
            border: '1px solid rgba(0, 255, 255, 0.08)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
        >
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0%, rgba(0, 255, 255, 0.08) 10%, transparent 20%)',
            }}
            animate={{ rotate: -360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>

        {/* Core Ring */}
        <motion.div
          className="absolute rounded-full"
          style={{ 
            width: 300, 
            height: 300,
            border: '2px solid rgba(0, 255, 255, 0.1)',
            boxShadow: '0 0 40px rgba(0, 255, 255, 0.05), inset 0 0 40px rgba(0, 255, 255, 0.03)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {/* Tick marks */}
          {Array.from({ length: 36 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute origin-bottom"
              style={{
                width: '2px',
                height: i % 3 === 0 ? '8px' : '4px',
                backgroundColor: i % 3 === 0 ? 'rgba(0, 255, 255, 0.25)' : 'rgba(0, 255, 255, 0.1)',
                borderRadius: '1px',
                top: '0',
                left: '50%',
                transform: `translateX(-50%) rotate(${i * 10}deg)`,
                transformOrigin: '50% 150px',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 + i * 0.01 }}
            />
          ))}
        </motion.div>

        {/* Center Logo - Subtle */}
        <motion.div
          className="absolute flex items-center justify-center"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
        >
          <div 
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: '#050505',
              border: '2px solid rgba(0, 255, 255, 0.2)',
              boxShadow: '0 0 30px rgba(0, 255, 255, 0.1)',
            }}
          >
            <motion.span 
              className="font-display text-xl font-bold"
              style={{ 
                color: '#00FFFF',
                textShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
              }}
              animate={{ 
                textShadow: [
                  '0 0 10px rgba(0, 255, 255, 0.5)',
                  '0 0 20px rgba(0, 255, 255, 0.7)',
                  '0 0 10px rgba(0, 255, 255, 0.5)'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              SGI
            </motion.span>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <CircularNav />

      {/* Scan Line Effect */}
      {!isInitialAnimationComplete && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 1.3, duration: 0.3 }}
        >
          <motion.div
            className="absolute left-0 right-0 h-[2px]"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.8), transparent)',
              boxShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
            }}
            initial={{ top: '-2px' }}
            animate={{ top: '100vh' }}
            transition={{ duration: 1.2, ease: 'linear' }}
          />
        </motion.div>
      )}

      {/* Main Content */}
      <motion.main
        className="relative z-10 min-h-screen pt-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: isInitialAnimationComplete ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      >
        {children}
      </motion.main>

      {/* Corner Decorations - Enhanced */}
      <CornerDecoration position="top-left" />
      <CornerDecoration position="top-right" />
      <CornerDecoration position="bottom-left" />
      <CornerDecoration position="bottom-right" />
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
    'top-left': { top: 12, left: 12 },
    'top-right': { top: 12, right: 12 },
    'bottom-left': { bottom: 12, left: 12 },
    'bottom-right': { bottom: 12, right: 12 },
  };

  return (
    <motion.div
      className="fixed pointer-events-none z-20"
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
          stroke="rgba(0, 255, 255, 0.3)"
          strokeWidth="2"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.3, duration: 0.5 }}
        />
        <motion.path
          d="M0 40 L0 60 L20 60"
          stroke="rgba(0, 255, 255, 0.1)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
        />
        <motion.circle 
          cx="0" 
          cy="0" 
          r="2" 
          fill="rgba(0, 255, 255, 0.4)"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.6 }}
        />
      </svg>
    </motion.div>
  );
}
