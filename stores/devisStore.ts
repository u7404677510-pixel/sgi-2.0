import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { 
  Intervention, 
  LigneFacturation, 
  Client, 
  LineType,
  calculateLineTotals,
  calculateInterventionTotals,
  generateDevisNumber
} from '@/types';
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

const COLLECTION_NAME = 'interventions';

interface DevisState {
  // Current devis being edited
  currentDevis: Partial<Intervention> | null;
  
  // All saved interventions
  interventions: Intervention[];
  
  // UI State
  isLoading: boolean;
  error: string | null;
  _hasHydrated: boolean;
  
  // Actions - Current Devis
  initNewDevis: () => void;
  setArtisan: (artisanId: string) => void;
  setClient: (client: Client) => void;
  setCommission: (amount: number) => void;
  setLienPaiement: (url: string) => void;
  addLigne: (type: LineType, description?: string) => void;
  updateLigne: (id: string, updates: Partial<LigneFacturation>) => void;
  removeLigne: (id: string) => void;
  reorderLignes: (lignes: LigneFacturation[]) => void;
  
  // Actions - Persistence
  saveDevis: () => Promise<string | null>;
  loadDevis: (id: string) => Promise<void>;
  fetchAllInterventions: () => Promise<void>;
  subscribeToInterventions: () => () => void;
  updateStatut: (id: string, statut: Intervention['statut']) => Promise<boolean>;
  deleteIntervention: (id: string) => Promise<boolean>;
  
  // Computed
  getTotals: () => ReturnType<typeof calculateInterventionTotals> & { commission_ht: number; commission_ttc: number };
}

export const useDevisStore = create<DevisState>()((set, get) => ({
  currentDevis: null,
  interventions: [],
  isLoading: false,
  error: null,
  _hasHydrated: false,
  
  initNewDevis: () => {
    set({
      currentDevis: {
        numero_devis: generateDevisNumber(),
        date_creation: new Date().toISOString(),
        lignes: [],
        client: {
          nom: '',
          adresse: '',
          code_postal: '',
          ville: '',
          email: ''
        },
        lien_paiement: '',
        commission_ht: 0,
        commission_ttc: 0,
        statut: 'brouillon',
        ...calculateInterventionTotals([])
      }
    });
  },
  
  setArtisan: (artisanId: string) => {
    set(state => ({
      currentDevis: state.currentDevis 
        ? { ...state.currentDevis, artisan_id: artisanId }
        : null
    }));
  },
  
  setClient: (client: Client) => {
    set(state => ({
      currentDevis: state.currentDevis 
        ? { ...state.currentDevis, client }
        : null
    }));
  },
  
  setCommission: (amountTTC: number) => {
    // La commission est saisie en TTC, on calcule le HT
    const commission_ttc = amountTTC;
    const commission_ht = Math.round((amountTTC / 1.20) * 100) / 100; // TVA 20%
    
    set(state => ({
      currentDevis: state.currentDevis 
        ? { 
            ...state.currentDevis, 
            commission_ht,
            commission_ttc,
            total_frais_ht: commission_ht,
          }
        : null
    }));
  },
  
  setLienPaiement: (url: string) => {
    set(state => ({
      currentDevis: state.currentDevis 
        ? { ...state.currentDevis, lien_paiement: url }
        : null
    }));
  },
  
  addLigne: (type: LineType, description?: string) => {
    // Ne pas permettre l'ajout de frais_relation (commission gérée séparément)
    if (type === 'frais_relation') return;
    
    const newLigne: Omit<LigneFacturation, 'id' | 'total_ht' | 'total_ttc'> = {
      type,
      description: description || (type === 'main_oeuvre' ? 'Prestation' : 'Article'),
      quantite: 1,
      prix_unitaire: 0,
      tva: 20
    };
    
    const ligne: LigneFacturation = {
      id: uuidv4(),
      ...newLigne,
      ...calculateLineTotals(newLigne)
    };
    
    set(state => {
      if (!state.currentDevis) return state;
      
      const newLignes = [...(state.currentDevis.lignes || []), ligne];
      
      return {
        currentDevis: {
          ...state.currentDevis,
          lignes: newLignes,
          ...calculateInterventionTotals(newLignes)
        }
      };
    });
  },
  
  updateLigne: (id: string, updates: Partial<LigneFacturation>) => {
    set(state => {
      if (!state.currentDevis?.lignes) return state;
      
      const newLignes = state.currentDevis.lignes.map(ligne => {
        if (ligne.id !== id) return ligne;
        
        const updated = { ...ligne, ...updates };
        // Recalculate totals if price/quantity/tva changed
        if ('quantite' in updates || 'prix_unitaire' in updates || 'tva' in updates) {
          const totals = calculateLineTotals(updated);
          return { ...updated, ...totals };
        }
        return updated;
      });
      
      return {
        currentDevis: {
          ...state.currentDevis,
          lignes: newLignes,
          ...calculateInterventionTotals(newLignes)
        }
      };
    });
  },
  
  removeLigne: (id: string) => {
    set(state => {
      if (!state.currentDevis?.lignes) return state;
      
      const newLignes = state.currentDevis.lignes.filter(l => l.id !== id);
      
      return {
        currentDevis: {
          ...state.currentDevis,
          lignes: newLignes,
          ...calculateInterventionTotals(newLignes)
        }
      };
    });
  },
  
  reorderLignes: (lignes: LigneFacturation[]) => {
    set(state => ({
      currentDevis: state.currentDevis 
        ? { ...state.currentDevis, lignes }
        : null
    }));
  },
  
  saveDevis: async () => {
    const { currentDevis } = get();
    if (!currentDevis || !currentDevis.artisan_id || !currentDevis.client) {
      set({ error: 'Données du devis incomplètes' });
      return null;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const totals = calculateInterventionTotals(currentDevis.lignes || []);
      
      if (currentDevis.id) {
        // Update existing in Firebase
        const docRef = doc(db, COLLECTION_NAME, currentDevis.id);
        const updateData = {
          ...currentDevis,
          ...totals,
          total_frais_ht: currentDevis.commission_ht || 0,
          updated_at: new Date().toISOString(),
        };
        await updateDoc(docRef, updateData);
        
        set({ isLoading: false });
        return currentDevis.id;
      } else {
        // Create new in Firebase
        const newIntervention = {
          numero_devis: currentDevis.numero_devis || generateDevisNumber(),
          date_creation: currentDevis.date_creation || new Date().toISOString(),
          artisan_id: currentDevis.artisan_id,
          client: currentDevis.client,
          lignes: currentDevis.lignes || [],
          lien_paiement: currentDevis.lien_paiement || '',
          commission_ht: currentDevis.commission_ht || 0,
          commission_ttc: currentDevis.commission_ttc || 0,
          ...totals,
          total_frais_ht: currentDevis.commission_ht || 0,
          statut: 'brouillon',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        
        const docRef = await addDoc(collection(db, COLLECTION_NAME), newIntervention);
        
        set({ 
          currentDevis: { ...newIntervention, id: docRef.id } as Intervention,
          isLoading: false 
        });
        
        return docRef.id;
      }
    } catch (error) {
      console.error('Error saving devis:', error);
      set({ error: 'Erreur lors de la sauvegarde', isLoading: false });
      return null;
    }
  },
  
  loadDevis: async (id: string) => {
    const intervention = get().interventions.find(i => i.id === id);
    if (intervention) {
      set({ currentDevis: { ...intervention } });
    }
  },
  
  fetchAllInterventions: async () => {
    set({ isLoading: true, error: null });
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const interventions: Intervention[] = [];
      querySnapshot.forEach((doc) => {
        interventions.push({ id: doc.id, ...doc.data() } as Intervention);
      });
      set({ interventions, isLoading: false, _hasHydrated: true });
    } catch (error) {
      console.error('Error fetching interventions:', error);
      set({ error: 'Erreur lors du chargement des interventions', isLoading: false, _hasHydrated: true });
    }
  },
  
  subscribeToInterventions: () => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const interventions: Intervention[] = [];
      querySnapshot.forEach((doc) => {
        interventions.push({ id: doc.id, ...doc.data() } as Intervention);
      });
      set({ interventions, _hasHydrated: true });
    }, (error) => {
      console.error('Error subscribing to interventions:', error);
      set({ error: 'Erreur de synchronisation', _hasHydrated: true });
    });
    
    return unsubscribe;
  },
  
  updateStatut: async (id: string, statut: Intervention['statut']) => {
    set({ isLoading: true, error: null });
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        statut,
        updated_at: new Date().toISOString(),
      });
      
      set(state => ({
        interventions: state.interventions.map(i => 
          i.id === id ? { ...i, statut, updated_at: new Date().toISOString() } : i
        ),
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Error updating statut:', error);
      set({ error: 'Erreur lors de la mise à jour', isLoading: false });
      return false;
    }
  },
  
  deleteIntervention: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      
      set(state => ({
        interventions: state.interventions.filter(i => i.id !== id),
        currentDevis: state.currentDevis?.id === id ? null : state.currentDevis,
        isLoading: false
      }));
      
      return true;
    } catch (error) {
      console.error('Error deleting intervention:', error);
      set({ error: 'Erreur lors de la suppression', isLoading: false });
      return false;
    }
  },
  
  getTotals: () => {
    const { currentDevis } = get();
    if (!currentDevis?.lignes) {
      return {
        total_main_oeuvre_ht: 0,
        total_materiel_ht: 0,
        total_frais_ht: 0,
        total_global_ht: 0,
        total_global_ttc: 0,
        commission_ht: 0,
        commission_ttc: 0
      };
    }
    const totals = calculateInterventionTotals(currentDevis.lignes);
    return {
      ...totals,
      total_frais_ht: currentDevis.commission_ht || 0,
      commission_ht: currentDevis.commission_ht || 0,
      commission_ttc: currentDevis.commission_ttc || 0
    };
  }
}));
