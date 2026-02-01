'use client';

import { motion } from 'framer-motion';
import { ReactNode, CSSProperties } from 'react';

interface NeonTextProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  color?: 'cyan' | 'orange' | 'red' | 'green' | 'purple' | 'gold';
  glow?: boolean;
  subtle?: boolean;
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

const colorConfig = {
  cyan: {
    color: '#00FFFF',
    glow: '0 0 10px #00FFFF, 0 0 20px #00FFFF, 0 0 40px rgba(0, 255, 255, 0.5)',
    glowSubtle: '0 0 5px rgba(0, 255, 255, 0.5), 0 0 10px rgba(0, 255, 255, 0.3)',
    glowIntense: '0 0 15px #00FFFF, 0 0 30px #00FFFF, 0 0 60px rgba(0, 255, 255, 0.6)',
  },
  orange: {
    color: '#FF8C00',
    glow: '0 0 10px #FF8C00, 0 0 20px #FF8C00, 0 0 40px rgba(255, 140, 0, 0.5)',
    glowSubtle: '0 0 5px rgba(255, 140, 0, 0.5), 0 0 10px rgba(255, 140, 0, 0.3)',
    glowIntense: '0 0 15px #FF8C00, 0 0 30px #FF8C00, 0 0 60px rgba(255, 140, 0, 0.6)',
  },
  red: {
    color: '#FF0040',
    glow: '0 0 10px #FF0040, 0 0 20px #FF0040, 0 0 40px rgba(255, 0, 64, 0.5)',
    glowSubtle: '0 0 5px rgba(255, 0, 64, 0.5), 0 0 10px rgba(255, 0, 64, 0.3)',
    glowIntense: '0 0 15px #FF0040, 0 0 30px #FF0040, 0 0 60px rgba(255, 0, 64, 0.6)',
  },
  green: {
    color: '#00FF88',
    glow: '0 0 10px #00FF88, 0 0 20px #00FF88, 0 0 40px rgba(0, 255, 136, 0.5)',
    glowSubtle: '0 0 5px rgba(0, 255, 136, 0.5), 0 0 10px rgba(0, 255, 136, 0.3)',
    glowIntense: '0 0 15px #00FF88, 0 0 30px #00FF88, 0 0 60px rgba(0, 255, 136, 0.6)',
  },
  purple: {
    color: '#A78BFA',
    glow: '0 0 10px #A78BFA, 0 0 20px #A78BFA, 0 0 40px rgba(167, 139, 250, 0.5)',
    glowSubtle: '0 0 5px rgba(167, 139, 250, 0.5), 0 0 10px rgba(167, 139, 250, 0.3)',
    glowIntense: '0 0 15px #A78BFA, 0 0 30px #A78BFA, 0 0 60px rgba(167, 139, 250, 0.6)',
  },
  gold: {
    color: '#FFD700',
    glow: '0 0 10px #FFD700, 0 0 20px #FFD700, 0 0 40px rgba(255, 215, 0, 0.5)',
    glowSubtle: '0 0 5px rgba(255, 215, 0, 0.5), 0 0 10px rgba(255, 215, 0, 0.3)',
    glowIntense: '0 0 15px #FFD700, 0 0 30px #FFD700, 0 0 60px rgba(255, 215, 0, 0.6)',
  },
};

export function NeonText({
  children,
  as: Component = 'span',
  color = 'cyan',
  glow = true,
  subtle = false,
  animate = false,
  className = '',
  style = {},
}: NeonTextProps) {
  const config = colorConfig[color];
  
  const textStyle: CSSProperties = {
    color: config.color,
    textShadow: glow ? (subtle ? config.glowSubtle : config.glow) : undefined,
    ...style,
  };

  if (animate) {
    const MotionComponent = motion[Component] as typeof motion.span;
    
    return (
      <MotionComponent
        className={`font-display ${className}`}
        style={textStyle}
        animate={{
          textShadow: [config.glow, config.glowIntense, config.glow],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {children}
      </MotionComponent>
    );
  }

  return (
    <Component className={`font-display ${className}`} style={textStyle}>
      {children}
    </Component>
  );
}

// Typewriter effect text
interface TypewriterTextProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
  color?: string;
}

export function TypewriterText({
  text,
  className = '',
  delay = 0,
  speed = 0.04,
  color = 'rgba(0, 255, 255, 0.8)',
}: TypewriterTextProps) {
  return (
    <motion.span 
      className={`font-mono ${className}`}
      style={{ color }}
    >
      {text.split('').map((char, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + index * speed }}
        >
          {char}
        </motion.span>
      ))}
      <motion.span
        className="inline-block w-2 h-4 ml-1"
        style={{ backgroundColor: color }}
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
      />
    </motion.span>
  );
}

// Data display with label - Premium
interface DataDisplayProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: 'cyan' | 'orange' | 'red' | 'green' | 'purple' | 'gold';
  size?: 'sm' | 'md' | 'lg';
}

export function DataDisplay({ 
  label, 
  value, 
  unit, 
  color = 'cyan',
  size = 'md',
}: DataDisplayProps) {
  const config = colorConfig[color];
  
  const sizes = {
    sm: { value: '18px', label: '9px', unit: '11px' },
    md: { value: '24px', label: '10px', unit: '13px' },
    lg: { value: '32px', label: '11px', unit: '14px' },
  };

  return (
    <div className="flex flex-col gap-1">
      <span 
        className="font-display uppercase"
        style={{ 
          fontSize: sizes[size].label,
          letterSpacing: '0.15em',
          color: 'rgba(0, 255, 255, 0.5)',
        }}
      >
        {label}
      </span>
      <div className="flex items-baseline gap-1.5">
        <span 
          className="font-display font-bold"
          style={{ 
            fontSize: sizes[size].value,
            color: config.color,
            textShadow: config.glowSubtle,
          }}
        >
          {value}
        </span>
        {unit && (
          <span 
            style={{ 
              fontSize: sizes[size].unit,
              color: 'rgba(0, 255, 255, 0.6)',
            }}
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

// Gradient Text Component
interface GradientTextProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  from?: string;
  to?: string;
  className?: string;
}

export function GradientText({
  children,
  as: Component = 'span',
  from = '#00FFFF',
  to = '#00FF88',
  className = '',
}: GradientTextProps) {
  return (
    <Component
      className={`font-display ${className}`}
      style={{
        background: `linear-gradient(135deg, ${from}, ${to})`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}
    >
      {children}
    </Component>
  );
}

// Label component for forms
interface LabelProps {
  children: ReactNode;
  className?: string;
  required?: boolean;
}

export function Label({ children, className = '', required = false }: LabelProps) {
  return (
    <label 
      className={`block font-display uppercase ${className}`}
      style={{
        fontSize: '10px',
        letterSpacing: '0.15em',
        color: 'rgba(0, 255, 255, 0.6)',
        marginBottom: '8px',
      }}
    >
      {children}
      {required && (
        <span style={{ color: '#FF0040', marginLeft: '4px' }}>*</span>
      )}
    </label>
  );
}
