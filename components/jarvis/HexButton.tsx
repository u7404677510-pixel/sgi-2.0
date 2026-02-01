'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface HexButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  hexShape?: boolean;
}

const variantConfig = {
  primary: {
    bg: 'rgba(0, 255, 255, 0.08)',
    bgHover: 'rgba(0, 255, 255, 0.15)',
    border: 'rgba(0, 255, 255, 0.4)',
    borderHover: 'rgba(0, 255, 255, 0.8)',
    text: '#00FFFF',
    glow: 'rgba(0, 255, 255, 0.4)',
    shadow: '0 0 20px rgba(0, 255, 255, 0.2)',
    shadowHover: '0 0 30px rgba(0, 255, 255, 0.4)',
  },
  secondary: {
    bg: 'rgba(10, 10, 10, 0.6)',
    bgHover: 'rgba(0, 255, 255, 0.1)',
    border: 'rgba(0, 255, 255, 0.15)',
    borderHover: 'rgba(0, 255, 255, 0.4)',
    text: 'rgba(0, 255, 255, 0.7)',
    textHover: '#00FFFF',
    glow: 'rgba(0, 255, 255, 0.2)',
    shadow: 'none',
    shadowHover: '0 0 20px rgba(0, 255, 255, 0.15)',
  },
  danger: {
    bg: 'rgba(255, 0, 64, 0.08)',
    bgHover: 'rgba(255, 0, 64, 0.15)',
    border: 'rgba(255, 0, 64, 0.4)',
    borderHover: 'rgba(255, 0, 64, 0.8)',
    text: '#FF0040',
    glow: 'rgba(255, 0, 64, 0.4)',
    shadow: '0 0 20px rgba(255, 0, 64, 0.2)',
    shadowHover: '0 0 30px rgba(255, 0, 64, 0.4)',
  },
  success: {
    bg: 'rgba(0, 255, 136, 0.08)',
    bgHover: 'rgba(0, 255, 136, 0.15)',
    border: 'rgba(0, 255, 136, 0.4)',
    borderHover: 'rgba(0, 255, 136, 0.8)',
    text: '#00FF88',
    glow: 'rgba(0, 255, 136, 0.4)',
    shadow: '0 0 20px rgba(0, 255, 136, 0.2)',
    shadowHover: '0 0 30px rgba(0, 255, 136, 0.4)',
  },
};

export function HexButton({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  hexShape = true,
  className = '',
  disabled,
  ...motionProps
}: HexButtonProps) {
  const config = variantConfig[variant];

  const sizeStyles = {
    sm: { padding: '8px 16px', fontSize: '12px', gap: '6px' },
    md: { padding: '12px 24px', fontSize: '13px', gap: '8px' },
    lg: { padding: '16px 32px', fontSize: '14px', gap: '10px' },
  };

  const iconSizes = { sm: 14, md: 16, lg: 20 };

  const hexClipPath = hexShape
    ? { clipPath: 'polygon(8% 0%, 92% 0%, 100% 50%, 92% 100%, 8% 100%, 0% 50%)' }
    : { borderRadius: '10px' };

  return (
    <motion.button
      className={`relative font-display font-semibold uppercase flex items-center justify-center transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{
        ...hexClipPath,
        ...sizeStyles[size],
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        color: config.text,
        letterSpacing: '0.1em',
        boxShadow: config.shadow,
      }}
      whileHover={{ 
        scale: disabled ? 1 : 1.03,
        backgroundColor: config.bgHover,
        borderColor: config.borderHover,
        boxShadow: config.shadowHover,
      }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      disabled={disabled || loading}
      {...motionProps}
    >
      {/* Shimmer Effect */}
      <motion.div
        className="absolute inset-0 opacity-0 pointer-events-none"
        style={{
          ...hexClipPath,
          background: `linear-gradient(90deg, transparent 0%, ${config.glow} 50%, transparent 100%)`,
          backgroundSize: '200% 100%',
        }}
        whileHover={{ opacity: 0.5 }}
        animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
        transition={{ 
          backgroundPosition: { duration: 2, repeat: Infinity, ease: 'linear' },
        }}
      />

      {/* Loading Spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            style={{
              width: '20px',
              height: '20px',
              border: `2px solid ${config.text}`,
              borderTopColor: 'transparent',
              borderRadius: '50%',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      )}

      {/* Content */}
      <span 
        className="relative flex items-center justify-center"
        style={{ 
          gap: sizeStyles[size].gap,
          opacity: loading ? 0 : 1,
        }}
      >
        {Icon && iconPosition === 'left' && <Icon size={iconSizes[size]} />}
        {children}
        {Icon && iconPosition === 'right' && <Icon size={iconSizes[size]} />}
      </span>
    </motion.button>
  );
}

// Icon-only button variant - Premium
interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  icon: LucideIcon;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
}

export function IconButton({
  icon: Icon,
  variant = 'secondary',
  size = 'md',
  className = '',
  ...motionProps
}: IconButtonProps) {
  const config = variantConfig[variant];

  const sizeStyles = {
    sm: { padding: '8px', size: 14 },
    md: { padding: '10px', size: 18 },
    lg: { padding: '14px', size: 22 },
  };

  return (
    <motion.button
      className={`rounded-xl transition-all duration-300 ${className}`}
      style={{
        padding: sizeStyles[size].padding,
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        color: config.text,
      }}
      whileHover={{ 
        scale: 1.1,
        backgroundColor: config.bgHover,
        borderColor: config.borderHover,
        boxShadow: config.shadowHover,
      }}
      whileTap={{ scale: 0.9 }}
      {...motionProps}
    >
      <Icon size={sizeStyles[size].size} />
    </motion.button>
  );
}
