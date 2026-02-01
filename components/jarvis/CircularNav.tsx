'use client';

import { motion } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Users, FileText, Database } from 'lucide-react';

const navItems = [
  { href: '/', icon: Home, label: 'Accueil' },
  { href: '/artisans', icon: Users, label: 'Artisans' },
  { href: '/cockpit', icon: FileText, label: 'Cockpit' },
  { href: '/database', icon: Database, label: 'Database' },
];

export function CircularNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <motion.div
        className="relative flex items-center justify-center pt-4"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        {/* Background blur bar */}
        <div 
          className="absolute top-0 left-0 right-0 h-20 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(3, 3, 3, 0.95) 0%, transparent 100%)',
          }}
        />

        {/* Nav Container */}
        <div 
          className="relative flex items-center gap-1 px-2 py-2 rounded-2xl"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.9)',
            border: '1px solid rgba(0, 255, 255, 0.12)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 255, 255, 0.05)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Nav Items */}
          {navItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <motion.button
                key={item.href}
                onClick={() => router.push(item.href)}
                className="relative flex flex-col items-center gap-1 px-5 py-2.5 rounded-xl transition-all duration-300"
                style={{
                  backgroundColor: isActive ? 'rgba(0, 255, 255, 0.1)' : 'transparent',
                  color: isActive ? '#00FFFF' : 'rgba(0, 255, 255, 0.5)',
                }}
                whileHover={{ 
                  backgroundColor: isActive ? 'rgba(0, 255, 255, 0.1)' : 'rgba(0, 255, 255, 0.05)',
                  color: '#00FFFF',
                }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
              >
                <Icon size={18} />
                <span 
                  className="text-[10px] font-display uppercase"
                  style={{ letterSpacing: '0.1em' }}
                >
                  {item.label}
                </span>
                
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full"
                    style={{
                      width: '24px',
                      height: '2px',
                      backgroundColor: '#00FFFF',
                      boxShadow: '0 0 10px rgba(0, 255, 255, 0.6)',
                    }}
                    layoutId="activeNav"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}

        </div>

        {/* Status Badge */}
        <motion.div
          className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.8)',
            border: '1px solid rgba(0, 255, 136, 0.2)',
          }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2 }}
        >
          <div className="relative">
            <motion.div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: '#00FF88' }}
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.div 
              className="absolute inset-0 w-2 h-2 rounded-full"
              style={{ backgroundColor: '#00FF88' }}
              animate={{ scale: [1, 2], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
          <span 
            className="text-[9px] font-mono uppercase"
            style={{ 
              color: 'rgba(0, 255, 136, 0.7)',
              letterSpacing: '0.1em',
            }}
          >
            Online
          </span>
        </motion.div>

        {/* Logo Badge */}
        <motion.div
          className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.8)',
            border: '1px solid rgba(0, 255, 255, 0.15)',
          }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2 }}
        >
          <span 
            className="text-xs font-display font-bold"
            style={{ 
              color: '#00FFFF',
              letterSpacing: '0.15em',
            }}
          >
            SGI
          </span>
          <span 
            className="text-[9px] font-mono"
            style={{ color: 'rgba(0, 255, 255, 0.4)' }}
          >
            v2.0
          </span>
        </motion.div>
      </motion.div>
    </nav>
  );
}
