'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassPanelProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  variant?: 'default' | 'dark' | 'highlight';
  glow?: boolean;
  hexagonal?: boolean;
  className?: string;
  noCorners?: boolean;
}

export function GlassPanel({
  children,
  variant = 'default',
  glow = false,
  hexagonal = false,
  noCorners = false,
  className = '',
  ...motionProps
}: GlassPanelProps) {
  const variantStyles = {
    default: {
      backgroundColor: 'rgba(10, 10, 10, 0.85)',
      border: '1px solid rgba(0, 255, 255, 0.12)',
      boxShadow: glow 
        ? '0 0 30px rgba(0, 255, 255, 0.15), 0 4px 30px rgba(0, 0, 0, 0.4)' 
        : '0 4px 30px rgba(0, 0, 0, 0.3)',
    },
    dark: {
      backgroundColor: 'rgba(5, 5, 5, 0.95)',
      border: '1px solid rgba(0, 255, 255, 0.08)',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5)',
    },
    highlight: {
      backgroundColor: 'rgba(0, 255, 255, 0.05)',
      border: '1px solid rgba(0, 255, 255, 0.25)',
      boxShadow: '0 0 20px rgba(0, 255, 255, 0.1)',
    },
  };

  return (
    <motion.div
      className={`relative backdrop-blur-[12px] rounded-xl ${hexagonal ? 'hexagon' : ''} ${className}`}
      style={variantStyles[variant]}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      {...motionProps}
    >
      {/* Corner Accents - Enhanced */}
      {!noCorners && (
        <>
          <div 
            className="absolute top-0 left-0 w-5 h-5 pointer-events-none"
            style={{
              borderTop: '2px solid rgba(0, 255, 255, 0.25)',
              borderLeft: '2px solid rgba(0, 255, 255, 0.25)',
              borderTopLeftRadius: '12px',
            }}
          />
          <div 
            className="absolute top-0 right-0 w-5 h-5 pointer-events-none"
            style={{
              borderTop: '2px solid rgba(0, 255, 255, 0.25)',
              borderRight: '2px solid rgba(0, 255, 255, 0.25)',
              borderTopRightRadius: '12px',
            }}
          />
          <div 
            className="absolute bottom-0 left-0 w-5 h-5 pointer-events-none"
            style={{
              borderBottom: '2px solid rgba(0, 255, 255, 0.25)',
              borderLeft: '2px solid rgba(0, 255, 255, 0.25)',
              borderBottomLeftRadius: '12px',
            }}
          />
          <div 
            className="absolute bottom-0 right-0 w-5 h-5 pointer-events-none"
            style={{
              borderBottom: '2px solid rgba(0, 255, 255, 0.25)',
              borderRight: '2px solid rgba(0, 255, 255, 0.25)',
              borderBottomRightRadius: '12px',
            }}
          />
        </>
      )}
      
      {children}
    </motion.div>
  );
}

// Variant with header
interface GlassPanelWithHeaderProps extends GlassPanelProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function GlassPanelWithHeader({
  title,
  subtitle,
  action,
  children,
  ...props
}: GlassPanelWithHeaderProps) {
  return (
    <GlassPanel {...props}>
      <div className="border-b border-glass-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg uppercase tracking-wider text-jarvis-cyan">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-jarvis-cyan/50 mt-1">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </GlassPanel>
  );
}
