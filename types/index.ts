// === ARTISAN ===
export type Metier = 'plombier' | 'electricien' | 'serrurier' | 'chauffagiste' | 'peintre' | 'maconnerie' | 'autre';

export const METIER_LABELS: Record<Metier, string> = {
  plombier: 'Plombier',
  electricien: 'Électricien',
  serrurier: 'Serrurier',
  chauffagiste: 'Chauffagiste',
  peintre: 'Peintre',
  maconnerie: 'Maçonnerie',
  autre: 'Autre',
};

export const METIER_COLORS: Record<Metier, string> = {
  plombier: '#00BFFF',
  electricien: '#FFD700',
  serrurier: '#FF6B00',
  chauffagiste: '#FF4444',
  peintre: '#A78BFA',
  maconnerie: '#00FF88',
  autre: '#888888',
};

export interface Artisan {
  id: string;
  nom_societe: string;
  nom_artisan: string;
  metier: Metier;
  adresse: string;
  code_postal: string;
  ville: string;
  siret: string;
  telephone: string;
  email?: string;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ArtisanFormData = Omit<Artisan, 'id' | 'created_at' | 'updated_at'>;

// === LIGNE DE FACTURATION ===
export type LineType = 'main_oeuvre' | 'materiel' | 'frais_relation';

export interface LigneFacturation {
  id: string;
  type: LineType;
  description: string;
  quantite: number;
  prix_unitaire: number;
  tva: number; // 20, 10, ou 5.5
  total_ht: number;
  total_ttc: number;
}

// === CLIENT ===
export interface Client {
  nom: string;
  adresse: string;
  code_postal: string;
  ville: string;
  telephone?: string;
  email: string;
}

// === INTERVENTION / DEVIS ===
export interface Intervention {
  id: string;
  numero_devis: string;
  date_creation: string;
  artisan_id: string;
  artisan?: Artisan;
  client: Client;
  lignes: LigneFacturation[];
  
  // Lien de paiement (optionnel, inclus dans le mail du devis)
  lien_paiement?: string;
  
  // Commission manuelle (interne, non affichée au client)
  commission_ht: number;
  commission_ttc: number;
  
  // Calculs automatiques
  total_main_oeuvre_ht: number;
  total_materiel_ht: number;
  total_frais_ht: number;
  total_global_ht: number;
  total_global_ttc: number;
  
  statut: 'brouillon' | 'envoye' | 'accepte' | 'refuse' | 'facture';
  created_at: string;
  updated_at: string;
}

export type InterventionFormData = Omit<Intervention, 'id' | 'created_at' | 'updated_at' | 'artisan'>;

// === SOCIETE JOEL (config) ===
export interface SocieteJoel {
  id: number;
  nom: string;
  adresse: string;
  siret: string;
  telephone: string;
  email: string;
  logo_url: string | null;
  iban?: string;
  bic?: string;
}

// === HELPERS ===
export const TVA_RATES = [20, 10, 5.5] as const;
export type TVARate = typeof TVA_RATES[number];

export const LINE_TYPE_LABELS: Record<LineType, string> = {
  main_oeuvre: "Main d'œuvre",
  materiel: "Matériel",
  frais_relation: "Frais de mise en relation"
};

export const STATUT_LABELS: Record<Intervention['statut'], string> = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  accepte: "Accepté",
  refuse: "Refusé",
  facture: "Facturé"
};

// === UTILITY FUNCTIONS ===
// Le prix_unitaire est saisi en TTC, on calcule le HT automatiquement
export function calculateLineTotals(ligne: Pick<LigneFacturation, 'quantite' | 'prix_unitaire' | 'tva'>): Pick<LigneFacturation, 'total_ht' | 'total_ttc'> {
  // prix_unitaire est en TTC
  const total_ttc = ligne.quantite * ligne.prix_unitaire;
  // On calcule le HT à partir du TTC
  const total_ht = total_ttc / (1 + ligne.tva / 100);
  return { 
    total_ht: Math.round(total_ht * 100) / 100, 
    total_ttc: Math.round(total_ttc * 100) / 100 
  };
}

export function calculateInterventionTotals(lignes: LigneFacturation[]): {
  total_main_oeuvre_ht: number;
  total_materiel_ht: number;
  total_frais_ht: number;
  total_global_ht: number;
  total_global_ttc: number;
} {
  const total_main_oeuvre_ht = lignes
    .filter(l => l.type === 'main_oeuvre')
    .reduce((sum, l) => sum + l.total_ht, 0);
  
  const total_materiel_ht = lignes
    .filter(l => l.type === 'materiel')
    .reduce((sum, l) => sum + l.total_ht, 0);
  
  const total_frais_ht = lignes
    .filter(l => l.type === 'frais_relation')
    .reduce((sum, l) => sum + l.total_ht, 0);
  
  const total_global_ht = total_main_oeuvre_ht + total_materiel_ht + total_frais_ht;
  const total_global_ttc = lignes.reduce((sum, l) => sum + l.total_ttc, 0);
  
  return {
    total_main_oeuvre_ht,
    total_materiel_ht,
    total_frais_ht,
    total_global_ht,
    total_global_ttc
  };
}

export function generateDevisNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `DEV-${year}${month}-${random}`;
}
