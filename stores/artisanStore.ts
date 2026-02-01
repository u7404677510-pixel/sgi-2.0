import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Artisan, ArtisanFormData } from '@/types';
import { db } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';

const COLLECTION_NAME = 'artisans';

interface ArtisanState {
  artisans: Artisan[];
  selectedArtisan: Artisan | null;
  isLoading: boolean;
  error: string | null;
  _hasHydrated: boolean;
  
  // Actions
  setHasHydrated: (state: boolean) => void;
  fetchArtisans: () => Promise<void>;
  subscribeToArtisans: () => () => void;
  addArtisan: (data: ArtisanFormData) => Promise<Artisan | null>;
  updateArtisan: (id: string, data: Partial<ArtisanFormData>) => Promise<boolean>;
  deleteArtisan: (id: string) => Promise<boolean>;
  selectArtisan: (artisan: Artisan | null) => void;
  getArtisanById: (id: string) => Artisan | undefined;
}

export const useArtisanStore = create<ArtisanState>()((set, get) => ({
  artisans: [],
  selectedArtisan: null,
  isLoading: false,
  error: null,
  _hasHydrated: false,
  
  setHasHydrated: (state: boolean) => {
    set({ _hasHydrated: state });
  },
  
  fetchArtisans: async () => {
    set({ isLoading: true, error: null });
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const artisans: Artisan[] = [];
      querySnapshot.forEach((doc) => {
        artisans.push({ id: doc.id, ...doc.data() } as Artisan);
      });
      set({ artisans, isLoading: false, _hasHydrated: true });
    } catch (error) {
      console.error('Error fetching artisans:', error);
      set({ error: 'Erreur lors du chargement des artisans', isLoading: false, _hasHydrated: true });
    }
  },
  
  subscribeToArtisans: () => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const artisans: Artisan[] = [];
      querySnapshot.forEach((doc) => {
        artisans.push({ id: doc.id, ...doc.data() } as Artisan);
      });
      set({ artisans, _hasHydrated: true });
    }, (error) => {
      console.error('Error subscribing to artisans:', error);
      set({ error: 'Erreur de synchronisation', _hasHydrated: true });
    });
    
    return unsubscribe;
  },
  
  addArtisan: async (data: ArtisanFormData) => {
    set({ isLoading: true, error: null });
    try {
      const newArtisan = {
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const docRef = await addDoc(collection(db, COLLECTION_NAME), newArtisan);
      const artisanWithId: Artisan = { id: docRef.id, ...newArtisan };
      
      set({ isLoading: false });
      return artisanWithId;
    } catch (error) {
      console.error('Error adding artisan:', error);
      set({ error: 'Erreur lors de l\'ajout de l\'artisan', isLoading: false });
      return null;
    }
  },
  
  updateArtisan: async (id: string, data: Partial<ArtisanFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        ...data,
        updated_at: new Date().toISOString(),
      });
      
      // Update local state
      set(state => ({
        artisans: state.artisans.map(a => 
          a.id === id 
            ? { ...a, ...data, updated_at: new Date().toISOString() } 
            : a
        ),
        selectedArtisan: state.selectedArtisan?.id === id 
          ? { ...state.selectedArtisan, ...data, updated_at: new Date().toISOString() }
          : state.selectedArtisan,
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Error updating artisan:', error);
      set({ error: 'Erreur lors de la mise à jour', isLoading: false });
      return false;
    }
  },
  
  deleteArtisan: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      
      set(state => ({
        artisans: state.artisans.filter(a => a.id !== id),
        selectedArtisan: state.selectedArtisan?.id === id ? null : state.selectedArtisan,
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Error deleting artisan:', error);
      set({ error: 'Erreur lors de la suppression', isLoading: false });
      return false;
    }
  },
  
  selectArtisan: (artisan: Artisan | null) => {
    set({ selectedArtisan: artisan });
  },
  
  getArtisanById: (id: string) => {
    return get().artisans.find(a => a.id === id);
  }
}));

// Hook to wait for hydration
export const useArtisanHydration = () => {
  return useArtisanStore(state => state._hasHydrated);
};
