'use client';

import { motion } from 'framer-motion';

interface ArcProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: 'cyan' | 'orange' | 'red' | 'green';
  label?: string;
  showValue?: boolean;
}

export function ArcProgress({
  progress,
  size = 120,
  strokeWidth = 4,
  color = 'cyan',
  label,
  showValue = true,
}: ArcProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI; // Semi-circle
  const offset = circumference - (progress / 100) * circumference;

  const colors = {
    cyan: { stroke: '#00FFFF', glow: 'rgba(0, 255, 255, 0.5)' },
    orange: { stroke: '#FF6B00', glow: 'rgba(255, 107, 0, 0.5)' },
    red: { stroke: '#FF0040', glow: 'rgba(255, 0, 64, 0.5)' },
    green: { stroke: '#00FF88', glow: 'rgba(0, 255, 136, 0.5)' },
  };

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg
        width={size}
        height={size / 2 + 10}
        viewBox={`0 0 ${size} ${size / 2 + 10}`}
      >
        {/* Background Arc */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(0, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Progress Arc */}
        <motion.path
          d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={colors[color].stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 6px ${colors[color].glow})`,
          }}
        />
        
        {/* End Dot */}
        <motion.circle
          cx={size / 2 + radius * Math.cos(Math.PI * (1 - progress / 100))}
          cy={size / 2 - radius * Math.sin(Math.PI * progress / 100)}
          r={strokeWidth}
          fill={colors[color].stroke}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8, duration: 0.3 }}
          style={{
            filter: `drop-shadow(0 0 8px ${colors[color].glow})`,
          }}
        />
      </svg>
      
      {/* Center Value */}
      {showValue && (
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/4 text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <span
            className={`text-2xl font-display font-bold`}
            style={{ color: colors[color].stroke }}
          >
            {progress}%
          </span>
        </motion.div>
      )}
      
      {/* Label */}
      {label && (
        <span className="mt-2 text-xs font-display uppercase tracking-wider text-jarvis-cyan/70">
          {label}
        </span>
      )}
    </div>
  );
}

// Full Circle Progress
interface CircleProgressProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: 'cyan' | 'orange' | 'red' | 'green';
  children?: React.ReactNode;
}

export function CircleProgress({
  progress,
  size = 100,
  strokeWidth = 4,
  color = 'cyan',
  children,
}: CircleProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const colors = {
    cyan: { stroke: '#00FFFF', glow: 'rgba(0, 255, 255, 0.5)' },
    orange: { stroke: '#FF6B00', glow: 'rgba(255, 107, 0, 0.5)' },
    red: { stroke: '#FF0040', glow: 'rgba(255, 0, 64, 0.5)' },
    green: { stroke: '#00FF88', glow: 'rgba(0, 255, 136, 0.5)' },
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(0, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        
        {/* Progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors[color].stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 6px ${colors[color].glow})`,
          }}
        />
      </svg>
      
      {/* Center Content */}
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
