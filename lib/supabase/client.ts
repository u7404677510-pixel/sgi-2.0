import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a mock client for build time when env vars are not set
const createSupabaseClient = (): SupabaseClient => {
  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a mock client that won't work but won't crash at build time
    console.warn('Supabase environment variables not configured. Using mock client.');
    return createClient('https://placeholder.supabase.co', 'placeholder-key');
  }
  return createClient(supabaseUrl, supabaseAnonKey);
};

export const supabase = createSupabaseClient();

export const isSupabaseConfigured = () => {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
};

// Types for database tables
export type Database = {
  public: {
    Tables: {
      artisans: {
        Row: {
          id: string;
          nom_societe: string;
          nom_artisan: string;
          adresse: string;
          code_postal: string;
          ville: string;
          siret: string;
          telephone: string;
          email: string | null;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['artisans']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['artisans']['Insert']>;
      };
      interventions: {
        Row: {
          id: string;
          numero_devis: string;
          artisan_id: string;
          client_nom: string;
          client_adresse: string;
          client_code_postal: string;
          client_ville: string;
          client_telephone: string | null;
          client_email: string | null;
          lignes: string; // JSONB stored as string
          total_main_oeuvre_ht: number;
          total_materiel_ht: number;
          total_frais_ht: number;
          total_global_ht: number;
          total_global_ttc: number;
          statut: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['interventions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['interventions']['Insert']>;
      };
      config_joel: {
        Row: {
          id: number;
          nom: string;
          adresse: string;
          siret: string;
          telephone: string;
          email: string;
          logo_url: string | null;
          iban: string | null;
          bic: string | null;
        };
        Insert: Omit<Database['public']['Tables']['config_joel']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['config_joel']['Insert']>;
      };
    };
  };
};
