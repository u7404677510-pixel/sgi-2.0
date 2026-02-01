# Joel Systems - Système de Facturation Intelligente

Interface de facturation immersive style J.A.R.V.I.S. (Iron Man) développée avec Next.js 14.

## Aperçu

Joel Systems est un logiciel de facturation conçu pour les apporteurs d'affaires qui gèrent des artisans partenaires. Il génère automatiquement 4 documents PDF par intervention :

1. **Devis Global** - Récapitulatif complet pour le client
2. **Facture Artisan** - Avec en-tête et logo de l'artisan (main d'œuvre)
3. **Facture Matériel** - En-tête Joel (matériel fourni)
4. **Facture Frais** - En-tête Joel (frais de mise en relation)

## Fonctionnalités

### Module A : Database Artisans ("L'Armurerie")
- Gestion CRUD complète des artisans partenaires
- Upload de logos vers Supabase Storage
- Recherche et filtrage

### Module B : Cockpit Devis ("Interface de Commande")
- Sélection d'artisan
- Informations client
- Éditeur de lignes avec drag & drop
- Calculateur temps réel
- Génération automatique des 4 PDFs

## Stack Technique

- **Frontend** : Next.js 14 (App Router), React 18
- **Styling** : Tailwind CSS + Design System JARVIS personnalisé
- **Animation** : Framer Motion
- **State Management** : Zustand
- **Backend** : Supabase (PostgreSQL + Storage)
- **PDF** : @react-pdf/renderer

## Installation

### 1. Cloner et installer

```bash
cd joel-systems
npm install
```

### 2. Configuration Supabase

1. Créez un projet sur [Supabase](https://supabase.com)
2. Copiez les credentials dans `.env.local` :

```bash
cp .env.local.example .env.local
```

Éditez `.env.local` :
```
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-clé-anon
```

### 3. Configuration Base de Données

Dans l'éditeur SQL de Supabase, exécutez le contenu de `supabase-setup.sql`.

### 4. Configuration Storage

1. Dans Supabase Dashboard > Storage
2. Créez un bucket nommé `logos`
3. Rendez-le public

### 5. Lancer le projet

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## Structure du Projet

```
joel-systems/
├── app/                    # Pages Next.js (App Router)
│   ├── page.tsx           # Dashboard
│   ├── artisans/          # Module Artisans
│   └── cockpit/           # Module Devis
├── components/
│   ├── jarvis/            # Design System JARVIS
│   ├── artisans/          # Composants artisans
│   ├── cockpit/           # Composants devis
│   └── pdf/               # Templates PDF
├── stores/                # Zustand stores
├── lib/                   # Utilitaires (Supabase, etc.)
├── types/                 # Types TypeScript
└── styles/                # CSS global
```

## Design System JARVIS

### Couleurs
- Fond : `#050505` (noir abysse)
- Accent : `#00FFFF` (cyan néon)
- Orange : `#FF6B00`
- Vert : `#00FF88`
- Violet : `#8B5CF6`

### Composants
- `GlassPanel` - Panels glassmorphism
- `HexButton` - Boutons hexagonaux
- `NeonText` - Texte avec effet néon
- `CircleProgress` - Indicateurs circulaires
- `JarvisLayout` - Layout avec cercles concentriques animés

## Workflow de Facturation

```
Client paye Total → Joel reçoit tout
                  ↓
         Joel reverse à l'artisan (main d'œuvre)
                  ↓
         Joel garde : Matériel + Frais de mise en relation
```

## Scripts

```bash
npm run dev      # Développement
npm run build    # Build production
npm run start    # Serveur production
npm run lint     # Vérification ESLint
```

## Licence

Projet privé - Tous droits réservés
