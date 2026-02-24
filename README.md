# S.G.I 2.0 - Système de Gestion des Interventions

Interface de facturation immersive style J.A.R.V.I.S. (Iron Man) développée avec Next.js 14 pour **SAS JOEL**.

## Aperçu

S.G.I 2.0 est un logiciel de facturation conçu pour les apporteurs d'affaires qui gèrent des artisans partenaires. Il génère automatiquement 4 documents PDF par intervention :

1. **Devis Global** - Récapitulatif complet pour le client (Main d'œuvre artisan + Matériel Joel)
2. **Facture Artisan** - Avec en-tête et logo de l'artisan (main d'œuvre)
3. **Facture Matériel** - En-tête SAS JOEL (matériel fourni)
4. **Facture Frais** - En-tête SAS JOEL (frais de mise en relation 30%)

## Fonctionnalités

### Module A : Database Artisans
- Gestion CRUD complète des artisans partenaires
- Informations complètes (SIRET, adresse, contact)

### Module B : Cockpit Devis
- Sélection d'artisan
- Informations client
- Éditeur de lignes (main d'œuvre / matériel)
- Calcul automatique des frais de mise en relation (30%)
- Génération automatique des 4 PDFs

### Module C : Database Interventions
- Historique de toutes les interventions
- Visualisation détaillée
- Génération des PDFs à tout moment

### Module D : Statistiques
- Vue d'ensemble du chiffre d'affaires
- Répartition par type (main d'œuvre, matériel, frais)

## Stack Technique

- **Frontend** : Next.js 14 (App Router), React 18
- **Styling** : Tailwind CSS + Design System JARVIS personnalisé
- **Animation** : Framer Motion
- **State Management** : Zustand
- **Backend** : Firebase Firestore
- **PDF** : @react-pdf/renderer

## Installation

### 1. Cloner et installer

```bash
npm install
```

### 2. Configuration Firebase

Le projet est déjà configuré avec Firebase. Les données sont stockées dans Firestore.

### 3. Lancer le projet

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## Structure du Projet

```
├── app/                    # Pages Next.js (App Router)
│   ├── page.tsx           # Page d'accueil
│   ├── artisans/          # Module Artisans
│   ├── cockpit/           # Module Devis
│   ├── database/          # Historique interventions
│   └── stats/             # Statistiques
├── components/
│   ├── jarvis/            # Design System JARVIS
│   ├── artisans/          # Composants artisans
│   ├── cockpit/           # Composants devis
│   └── pdf/               # Templates PDF
├── stores/                # Zustand stores
├── lib/                   # Firebase config
└── types/                 # Types TypeScript
```

## Design System JARVIS

### Couleurs
- Fond : `#050505` (noir abysse)
- Accent : `#A78BFA` (violet néon)
- Orange : `#FF6B00`
- Cyan : `#00FFFF`

### Composants
- `GlassPanel` - Panels glassmorphism
- `HexButton` - Boutons hexagonaux
- `NeonText` - Texte avec effet néon
- `JarvisLayout` - Layout avec animations

## Workflow de Facturation

```
Client paye Total → SAS JOEL reçoit tout
                  ↓
         JOEL reverse à l'artisan (main d'œuvre - frais)
                  ↓
         JOEL garde : Matériel + Frais de mise en relation (30%)
```

## Informations Société

**SAS JOEL**
- Adresse : 45 Rue Boursault, 75017 PARIS
- SIRET : 99322187800016
- Téléphone : 01 41 69 10 08
- Email : contact@monjoel.com

## Scripts

```bash
npm run dev      # Développement
npm run build    # Build production
npm run start    # Serveur production
npm run lint     # Vérification ESLint
```

## Licence

Projet privé - SAS JOEL - Tous droits réservés
