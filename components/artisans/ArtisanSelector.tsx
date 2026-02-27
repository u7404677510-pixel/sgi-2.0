'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Building2, Check, Search } from 'lucide-react';
import { Artisan, METIER_LABELS, METIER_COLORS } from '@/types';

interface ArtisanSelectorProps {
  artisans: Artisan[];
  selectedArtisan: Artisan | null;
  onSelect: (artisan: Artisan) => void;
  disabled?: boolean;
}

export function ArtisanSelector({
  artisans,
  selectedArtisan,
  onSelect,
  disabled = false,
}: ArtisanSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const filteredArtisans = artisans.filter(
    artisan =>
      artisan.nom_societe.toLowerCase().includes(searchQuery.toLowerCase()) ||
      artisan.nom_artisan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Update dropdown position when opened
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
      });
    }
  }, [isOpen]);

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full px-4 py-4 bg-jarvis-bg/50 border border-glass-border rounded-xl
          flex items-center justify-between gap-4
          transition-all duration-300
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-jarvis-cyan cursor-pointer'}
          ${isOpen ? 'border-jarvis-cyan shadow-jarvis-sm' : ''}
        `}
      >
        <div className="flex items-center gap-4">
          {/* Logo */}
          <div className="w-12 h-12 rounded-lg bg-jarvis-bg border border-jarvis-cyan/30 overflow-hidden flex-shrink-0">
            {selectedArtisan?.logo_url ? (
              <img
                src={selectedArtisan.logo_url}
                alt={selectedArtisan.nom_societe}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Building2 className="text-jarvis-cyan/30" size={20} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="text-left">
            {selectedArtisan ? (
              <>
                <p className="font-display text-jarvis-cyan uppercase tracking-wider">
                  {selectedArtisan.nom_societe}
                </p>
                <p className="text-sm text-jarvis-cyan/50">{selectedArtisan.nom_artisan}</p>
              </>
            ) : (
              <p className="text-jarvis-cyan/50">Sélectionner un artisan...</p>
            )}
          </div>
        </div>

        <ChevronDown
          className={`text-jarvis-cyan transition-transform ${isOpen ? 'rotate-180' : ''}`}
          size={20}
        />
      </button>

      {/* Dropdown - Fixed position */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0"
              style={{ zIndex: 9998 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown Panel - Fixed position */}
            <motion.div
              className="fixed"
              style={{
                top: dropdownPosition.top,
                left: dropdownPosition.left,
                width: dropdownPosition.width,
                zIndex: 9999,
              }}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="bg-jarvis-bg border border-jarvis-cyan/30 rounded-xl shadow-jarvis overflow-hidden">
                {/* Search */}
                <div className="p-3 border-b border-glass-border">
                  <div className="relative">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-jarvis-cyan/30"
                      size={16}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Rechercher..."
                      className="w-full pl-10 pr-4 py-2 bg-jarvis-bg/50 border border-glass-border rounded-lg text-jarvis-cyan placeholder:text-jarvis-cyan/30 focus:outline-none focus:border-jarvis-cyan/50"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Options */}
                <div className="max-h-60 overflow-y-auto">
                  {filteredArtisans.length === 0 ? (
                    <div className="p-4 text-center text-jarvis-cyan/50">
                      Aucun artisan trouvé
                    </div>
                  ) : (
                    filteredArtisans.map(artisan => (
                      <motion.button
                        key={artisan.id}
                        type="button"
                        onClick={() => {
                          onSelect(artisan);
                          setIsOpen(false);
                          setSearchQuery('');
                        }}
                        className={`
                          w-full px-4 py-3 flex items-center gap-4
                          hover:bg-jarvis-cyan/10 transition-colors
                          ${selectedArtisan?.id === artisan.id ? 'bg-jarvis-cyan/10' : ''}
                        `}
                        whileHover={{ x: 4 }}
                      >
                        {/* Logo */}
                        <div className="w-10 h-10 rounded-lg bg-jarvis-bg border border-jarvis-cyan/20 overflow-hidden flex-shrink-0">
                          {artisan.logo_url ? (
                            <img
                              src={artisan.logo_url}
                              alt={artisan.nom_societe}
                              className="w-full h-full object-contain p-1"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Building2 className="text-jarvis-cyan/30" size={16} />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-grow text-left">
                          <p className="text-jarvis-cyan font-medium">{artisan.nom_societe}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-jarvis-cyan/50">{artisan.nom_artisan}</p>
                            {artisan.metier && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: `${METIER_COLORS[artisan.metier]}15`,
                                  color: METIER_COLORS[artisan.metier],
                                }}
                              >
                                {METIER_LABELS[artisan.metier]}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Selected Check */}
                        {selectedArtisan?.id === artisan.id && (
                          <Check className="text-jarvis-green" size={18} />
                        )}
                      </motion.button>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
