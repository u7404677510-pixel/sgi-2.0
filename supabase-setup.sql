-- =====================================================
-- JOEL SYSTEMS - SUPABASE DATABASE SETUP
-- =====================================================
-- Execute this SQL in your Supabase SQL Editor to create
-- all required tables and storage buckets.
-- =====================================================

-- ===================
-- 1. CREATE TABLES
-- ===================

-- Table: artisans
-- Stores information about partner artisans
CREATE TABLE IF NOT EXISTS artisans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_societe TEXT NOT NULL,
  nom_artisan TEXT NOT NULL,
  adresse TEXT NOT NULL,
  code_postal TEXT NOT NULL,
  ville TEXT NOT NULL,
  siret TEXT NOT NULL UNIQUE,
  telephone TEXT NOT NULL,
  email TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: interventions
-- Stores quotes and interventions
CREATE TABLE IF NOT EXISTS interventions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_devis TEXT NOT NULL UNIQUE,
  artisan_id UUID REFERENCES artisans(id) ON DELETE SET NULL,
  client_nom TEXT NOT NULL,
  client_adresse TEXT NOT NULL,
  client_code_postal TEXT NOT NULL,
  client_ville TEXT NOT NULL,
  client_telephone TEXT,
  client_email TEXT,
  lignes JSONB NOT NULL DEFAULT '[]',
  total_main_oeuvre_ht DECIMAL(10,2) DEFAULT 0,
  total_materiel_ht DECIMAL(10,2) DEFAULT 0,
  total_frais_ht DECIMAL(10,2) DEFAULT 0,
  total_global_ht DECIMAL(10,2) DEFAULT 0,
  total_global_ttc DECIMAL(10,2) DEFAULT 0,
  statut TEXT DEFAULT 'brouillon',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: config_joel
-- Stores Joel company configuration (single row)
CREATE TABLE IF NOT EXISTS config_joel (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nom TEXT NOT NULL,
  adresse TEXT NOT NULL,
  siret TEXT NOT NULL,
  telephone TEXT NOT NULL,
  email TEXT NOT NULL,
  logo_url TEXT,
  iban TEXT,
  bic TEXT
);

-- ===================
-- 2. CREATE INDEXES
-- ===================

CREATE INDEX IF NOT EXISTS idx_artisans_nom_societe ON artisans(nom_societe);
CREATE INDEX IF NOT EXISTS idx_artisans_siret ON artisans(siret);
CREATE INDEX IF NOT EXISTS idx_interventions_numero_devis ON interventions(numero_devis);
CREATE INDEX IF NOT EXISTS idx_interventions_artisan_id ON interventions(artisan_id);
CREATE INDEX IF NOT EXISTS idx_interventions_statut ON interventions(statut);
CREATE INDEX IF NOT EXISTS idx_interventions_created_at ON interventions(created_at DESC);

-- ===================
-- 3. ROW LEVEL SECURITY (RLS)
-- ===================

-- Enable RLS on tables
ALTER TABLE artisans ENABLE ROW LEVEL SECURITY;
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE config_joel ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (adjust for production)
-- For development: Allow all operations with anon key

CREATE POLICY "Allow all artisans operations" ON artisans
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all interventions operations" ON interventions
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all config_joel operations" ON config_joel
  FOR ALL USING (true) WITH CHECK (true);

-- ===================
-- 4. STORAGE BUCKET
-- ===================

-- Note: Run this in a separate query or via Supabase Dashboard
-- Storage > Create Bucket > "logos" > Public

-- If using SQL (may require specific permissions):
-- INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true);

-- Storage policies for logos bucket (run after creating bucket)
-- CREATE POLICY "Allow public read logos" ON storage.objects
--   FOR SELECT USING (bucket_id = 'logos');

-- CREATE POLICY "Allow authenticated upload logos" ON storage.objects
--   FOR INSERT WITH CHECK (bucket_id = 'logos');

-- CREATE POLICY "Allow authenticated delete logos" ON storage.objects
--   FOR DELETE USING (bucket_id = 'logos');

-- ===================
-- 5. INSERT DEFAULT CONFIG
-- ===================

-- Insert default Joel configuration
INSERT INTO config_joel (id, nom, adresse, siret, telephone, email, logo_url, iban, bic)
VALUES (
  1,
  'Joel Systems',
  '123 Rue de la Technologie, 75001 Paris',
  '123 456 789 00012',
  '01 23 45 67 89',
  'contact@joel-systems.fr',
  NULL,
  'FR76 1234 5678 9012 3456 7890 123',
  'BNPAFRPP'
)
ON CONFLICT (id) DO NOTHING;

-- ===================
-- 6. TRIGGER FOR UPDATED_AT
-- ===================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for artisans
DROP TRIGGER IF EXISTS update_artisans_updated_at ON artisans;
CREATE TRIGGER update_artisans_updated_at
    BEFORE UPDATE ON artisans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger for interventions
DROP TRIGGER IF EXISTS update_interventions_updated_at ON interventions;
CREATE TRIGGER update_interventions_updated_at
    BEFORE UPDATE ON interventions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- Next steps:
-- 1. Create a storage bucket named "logos" (public)
-- 2. Copy your Supabase URL and anon key to .env.local
-- 3. Start the application with `npm run dev`
-- =====================================================
