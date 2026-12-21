# Site ACP — Agence de Croissance & Performance

État : **Bloc 1 livré** (architecture, design system, site public). Voir `docs/PLAN_TECHNIQUE.md`.

## Installation

```bash
npm install
cp .env.example .env.local   # renseigner les valeurs réelles (voir docs/A_RENSEIGNER.md)
npm run dev                  # http://localhost:3000
```

## Vérifications

```bash
npm run lint                 # TypeScript strict
npm run build                # build de production
npm start & BASE=http://localhost:3000 npm run check:links   # crawl : liens, H1 unique, sitemap, robots, llms.txt, 404
```

## Déploiement (provisoire)

Vercel ou tout hébergement Node 20+ : `npm run build && npm start`. Définir les variables de `.env.example` dans l'hébergeur. Instructions complètes (Supabase, cron, domaine email) au fil des blocs.

## Structure

- `src/app/(site)` : pages publiques (accueil, services, 5 pages de services, projets, outils, blog, audit gratuit, devis, à propos, contact, 4 pages légales)
- `src/config/site.ts` : coordonnées et paramètres (aucune valeur inventée)
- `src/lib/content` : contenu typé (services, pôles, outils, projets, témoignages, articles), miroir des futures tables
- `docs/` : plan technique, direction artistique, informations à fournir
