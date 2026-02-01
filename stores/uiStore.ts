import { create } from 'zustand';

type ActiveModule = 'dashboard' | 'artisans' | 'cockpit';

interface UIState {
  // Navigation
  activeModule: ActiveModule;
  
  // Modals
  isArtisanModalOpen: boolean;
  isPDFPreviewOpen: boolean;
  
  // Animations
  isInitialAnimationComplete: boolean;
  isNavigating: boolean;
  
  // Actions
  setActiveModule: (module: ActiveModule) => void;
  openArtisanModal: () => void;
  closeArtisanModal: () => void;
  openPDFPreview: () => void;
  closePDFPreview: () => void;
  setInitialAnimationComplete: () => void;
  setNavigating: (isNavigating: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeModule: 'dashboard',
  isArtisanModalOpen: false,
  isPDFPreviewOpen: false,
  isInitialAnimationComplete: false,
  isNavigating: false,
  
  setActiveModule: (module: ActiveModule) => {
    set({ isNavigating: true });
    setTimeout(() => {
      set({ activeModule: module, isNavigating: false });
    }, 300);
  },
  
  openArtisanModal: () => set({ isArtisanModalOpen: true }),
  closeArtisanModal: () => set({ isArtisanModalOpen: false }),
  
  openPDFPreview: () => set({ isPDFPreviewOpen: true }),
  closePDFPreview: () => set({ isPDFPreviewOpen: false }),
  
  setInitialAnimationComplete: () => set({ isInitialAnimationComplete: true }),
  setNavigating: (isNavigating: boolean) => set({ isNavigating })
}));
