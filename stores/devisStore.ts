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
  getTotals: () => ReturnType<typeof calculateInterventionTotals>;
}

const FRAIS_RELATION_PERCENTAGE = 0.30; // 30% de la main d'oeuvre

// Calcule les frais de mise en relation à partir des lignes main d'oeuvre
const calculateFraisRelation = (lignes: LigneFacturation[]): number => {
  const totalMainOeuvre = lignes
    .filter(l => l.type === 'main_oeuvre')
    .reduce((sum, l) => sum + (l.total_ht || 0), 0);
  
  return Math.round(totalMainOeuvre * FRAIS_RELATION_PERCENTAGE * 100) / 100;
};

// Met à jour la ligne frais_relation avec le nouveau montant
const updateFraisRelationLine = (lignes: LigneFacturation[]): LigneFacturation[] => {
  const fraisAmount = calculateFraisRelation(lignes);
  
  // Cherche la ligne frais_relation existante
  const existingFraisIndex = lignes.findIndex(l => l.type === 'frais_relation');
  
  if (existingFraisIndex >= 0) {
    // Met à jour la ligne existante
    const updatedFrais: LigneFacturation = {
      ...lignes[existingFraisIndex],
      prix_unitaire: fraisAmount,
      quantite: 1,
      ...calculateLineTotals({
        type: 'frais_relation',
        description: 'Frais de mise en relation (30% main d\'œuvre)',
        quantite: 1,
        prix_unitaire: fraisAmount,
        tva: 20
      })
    };
    
    const newLignes = [...lignes];
    newLignes[existingFraisIndex] = updatedFrais;
    return newLignes;
  } else {
    // Crée une nouvelle ligne frais_relation
    const fraisLigne: LigneFacturation = {
      id: uuidv4(),
      type: 'frais_relation',
      description: 'Frais de mise en relation (30% main d\'œuvre)',
      quantite: 1,
      prix_unitaire: fraisAmount,
      tva: 20,
      ...calculateLineTotals({
        type: 'frais_relation',
        description: 'Frais de mise en relation (30% main d\'œuvre)',
        quantite: 1,
        prix_unitaire: fraisAmount,
        tva: 20
      })
    };
    
    return [...lignes, fraisLigne];
  }
};

export const useDevisStore = create<DevisState>()((set, get) => ({
  currentDevis: null,
  interventions: [],
  isLoading: false,
  error: null,
  _hasHydrated: false,
  
  initNewDevis: () => {
    // Commence avec une ligne frais_relation à 0 (sera mise à jour quand on ajoute de la main d'oeuvre)
    const fraisLigne: LigneFacturation = {
      id: uuidv4(),
      type: 'frais_relation',
      description: 'Frais de mise en relation (30% main d\'œuvre)',
      quantite: 1,
      prix_unitaire: 0,
      tva: 20,
      total_ht: 0,
      total_ttc: 0
    };
    
    set({
      currentDevis: {
        numero_devis: generateDevisNumber(),
        date_creation: new Date().toISOString(),
        lignes: [fraisLigne],
        client: {
          nom: '',
          adresse: '',
          code_postal: '',
          ville: ''
        },
        statut: 'brouillon',
        ...calculateInterventionTotals([fraisLigne])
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
  
  addLigne: (type: LineType, description?: string) => {
    // Ne pas permettre l'ajout manuel de frais_relation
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
      
      let newLignes = [...(state.currentDevis.lignes || []), ligne];
      
      // Recalculer les frais de mise en relation si on ajoute de la main d'oeuvre
      if (type === 'main_oeuvre') {
        newLignes = updateFraisRelationLine(newLignes);
      }
      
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
      
      // Trouver la ligne à mettre à jour
      const ligneToUpdate = state.currentDevis.lignes.find(l => l.id === id);
      
      // Ne pas permettre la modification manuelle des frais_relation
      if (ligneToUpdate?.type === 'frais_relation') return state;
      
      let newLignes = state.currentDevis.lignes.map(ligne => {
        if (ligne.id !== id) return ligne;
        
        const updated = { ...ligne, ...updates };
        // Recalculate totals if price/quantity/tva changed
        if ('quantite' in updates || 'prix_unitaire' in updates || 'tva' in updates) {
          const totals = calculateLineTotals(updated);
          return { ...updated, ...totals };
        }
        return updated;
      });
      
      // Recalculer les frais de mise en relation si on modifie une ligne main_oeuvre
      if (ligneToUpdate?.type === 'main_oeuvre') {
        newLignes = updateFraisRelationLine(newLignes);
      }
      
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
      
      // Trouver la ligne à supprimer
      const ligneToRemove = state.currentDevis.lignes.find(l => l.id === id);
      
      // Ne pas permettre la suppression des frais_relation
      if (ligneToRemove?.type === 'frais_relation') return state;
      
      let newLignes = state.currentDevis.lignes.filter(l => l.id !== id);
      
      // Recalculer les frais de mise en relation si on supprime une ligne main_oeuvre
      if (ligneToRemove?.type === 'main_oeuvre') {
        newLignes = updateFraisRelationLine(newLignes);
      }
      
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
    const { currentDevis, interventions } = get();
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
          ...totals,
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
        total_global_ttc: 0
      };
    }
    return calculateInterventionTotals(currentDevis.lignes);
  }
}));
