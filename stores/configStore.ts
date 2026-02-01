import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SocieteJoel } from '@/types';

// Default Joel config
const defaultJoelConfig: SocieteJoel = {
  id: 1,
  nom: 'Joel Systems',
  adresse: '123 Rue de la Technologie, 75001 Paris',
  siret: '123 456 789 00012',
  telephone: '01 23 45 67 89',
  email: 'contact@joel-systems.fr',
  logo_url: null,
  iban: 'FR76 1234 5678 9012 3456 7890 123',
  bic: 'BNPAFRPP',
};

interface ConfigState {
  joelConfig: SocieteJoel;
  isLoading: boolean;
  error: string | null;
  
  fetchConfig: () => Promise<void>;
  updateConfig: (data: Partial<SocieteJoel>) => Promise<boolean>;
  setLocalConfig: (data: Partial<SocieteJoel>) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      joelConfig: defaultJoelConfig,
      isLoading: false,
      error: null,
      
      fetchConfig: async () => {
        // Data is already loaded from localStorage via persist
        set({ isLoading: false });
      },
      
      updateConfig: async (data: Partial<SocieteJoel>) => {
        set(state => ({
          joelConfig: { ...state.joelConfig, ...data },
        }));
        return true;
      },
      
      setLocalConfig: (data: Partial<SocieteJoel>) => {
        set(state => ({
          joelConfig: { ...state.joelConfig, ...data }
        }));
      },
    }),
    {
      name: 'joel-config-storage',
      partialize: (state) => ({ joelConfig: state.joelConfig }),
    }
  )
);
