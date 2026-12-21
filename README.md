# Site ACP — Agence de Croissance & Performance

État : **Bloc 1** (site public) et **Bloc 2** (base de données, authentification, administration) livrés. Voir `docs/PLAN_TECHNIQUE.md` et `docs/RECETTE.md`.

## Installation

```bash
npm install
cp .env.example .env.local   # renseigner les valeurs réelles (voir docs/A_RENSEIGNER.md)
npm run dev                  # http://localhost:3000
```

## Base de données (Supabase)

```bash
npm run db:apply             # applique supabase/migrations/*.sql dans l'ordre (idempotent, versions suivies)
npm run admin:create -- vous@domaine.sn "Prénom Nom" admin   # premier administrateur : mot de passe généré, affiché une fois
```

Rôles : `admin` (tout), `commercial` (CRM, devis, audits, rendez-vous, emails), `editeur` (services, projets, outils, blog, SEO).
L'administration est sur `/admin` ; changez le mot de passe initial dans « Mon compte ».

## Vérifications

```bash
npm run lint                 # TypeScript strict
npm run build                # build de production
npm start & BASE=http://localhost:3000 npm run check:links   # crawl : liens, H1 unique, sitemap, robots, llms.txt, 404
npm run test:rls             # RLS côté visiteur anonyme
node --env-file=.env.local scripts/test-roles.ts      # permissions par rôle (comptes de recette, voir docs/RECETTE.md)
node scripts/test-admin-e2e.mjs                       # recette navigateur de l'administration
```

Derrière un proxy HTTP (ex. environnement cloud), lancer Node avec `NODE_USE_ENV_PROXY=1`.

## Déploiement (provisoire)

Vercel ou tout hébergement Node 22+ : `npm run build && npm start`. Définir dans l'hébergeur les variables de `.env.example` (sauf `SUPABASE_ACCESS_TOKEN`). Dans Supabase > Authentication > URL Configuration, déclarer l'URL du site. Désactiver les inscriptions publiques (Authentication > Sign In / Providers > « Allow new users to sign up » : off) : les comptes sont créés uniquement par `admin:create`. Instructions complètes (Supabase, cron, domaine email) au fil des blocs.

## Structure

- `src/app/(site)` : pages publiques (accueil, services, 5 pages de services, projets, outils, blog, audit gratuit, devis, à propos, contact, 4 pages légales)
- `src/config/site.ts` : coordonnées et paramètres (aucune valeur inventée)
- `src/lib/content` : contenu typé (services, pôles, outils, projets, témoignages, articles), miroir des futures tables
- `docs/` : plan technique, direction artistique, informations à fournir
