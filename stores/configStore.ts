import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SocieteJoel } from '@/types';

// Incrementer cette version pour forcer la mise a jour des infos societe
const CONFIG_VERSION = 2;

// Informations officielles de la societe SAS JOEL
const defaultJoelConfig: SocieteJoel = {
  id: 1,
  nom: 'SAS JOEL',
  adresse: '45 Rue Boursault, 75017 PARIS',
  siret: '99322187800016',
  telephone: '01 41 69 10 08',
  email: 'contact@monjoel.com',
  logo_url: '/joel-logo-horizontal.png',
  iban: '',
  bic: '',
};

interface ConfigState {
  joelConfig: SocieteJoel;
  configVersion: number;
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
      configVersion: CONFIG_VERSION,
      isLoading: false,
      error: null,
      
      fetchConfig: async () => {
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
      partialize: (state) => ({ joelConfig: state.joelConfig, configVersion: state.configVersion }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<ConfigState> | undefined;
        // Si la version stockee est ancienne ou absente, on force les valeurs par defaut
        if (!persisted || !persisted.configVersion || persisted.configVersion < CONFIG_VERSION) {
          return {
            ...currentState,
            joelConfig: {
              ...defaultJoelConfig,
              // Conserver uniquement IBAN/BIC s'ils etaient renseignes
              iban: persisted?.joelConfig?.iban || '',
              bic: persisted?.joelConfig?.bic || '',
            },
            configVersion: CONFIG_VERSION,
          };
        }
        return {
          ...currentState,
          ...persisted,
        };
      },
    }
  )
);
