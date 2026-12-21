# ACP — Plan technique détaillé

## 1. Analyse de l'environnement (21/12/2026)

- **Fichiers fournis** : `agence acp.docx`, le cahier des charges (prompt maître). Aucun logo, visuel, coordonnée, client ou tarif fourni.
- **Code existant** : aucun. Projet vierge → stack recommandée par le cahier des charges.
- **Dépôt GitHub** : aucun dépôt rattaché au projet. Le code est livré dans les fichiers du projet (`acp-site/`) en attendant un dépôt.
- **Incohérence relevée** : le cahier des charges définit **3 pôles** (§3), mais l'accueil (§6, section 3) et le devis (§8, étape 2) parlent de **« cinq pôles »**. Décision : on retient les **3 pôles définis**. Les « cinq » correspondent aux **5 pages de services** du §5 ; elles sont rattachées aux pôles :
  - Pôle 01 Marketing & Acquisition → *Acquisition et développement commercial*, *Communication digitale et visibilité*
  - Pôle 02 Web & Applications → *Création web et solutions digitales*
  - Pôle 03 IA & Performance → *Automatisation et intelligence artificielle*, *Conseil et transformation des entreprises*

## 2. Stack

| Couche | Choix | Raison |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict | SSR/SSG pour le SEO, routes API serveur, un seul projet |
| Style | Tailwind CSS 4, design tokens dans `globals.css` | Aucun kit UI : identité propre, CSS léger |
| Données | Supabase PostgreSQL + RLS (Bloc 2) | Auth, stockage, RLS, migrations SQL versionnées |
| Auth admin | Supabase Auth + rôles (`admin`, `commercial`, `editeur`) | Compte initial créé par script/CLI, jamais en dur |
| Validation | Zod, côté serveur | Tous les formulaires |
| PDF | Génération serveur (`@react-pdf/renderer`) | Devis et rapports d'audit aux couleurs ACP |
| IA | Couche fournisseur configurable (`AI_PROVIDER` = openai \| anthropic) | Audit, analyse analytics, rédaction blog |
| Email | Resend (configurable), SPF/DKIM/DMARC | Transactionnel + séquences |
| Agenda | Google Calendar API (OAuth) + Meet | Créneaux réels, anti-double réservation |
| Analytics | Événements first-party en base + consentement | Tunnel complet, sans dépendre d'un tiers |
| Hébergement | Vercel (ou équivalent Node) + Supabase | Cron pour séquences et relances |

Dépendances limitées volontairement : au Bloc 1, uniquement `next`, `react`, `zod`, `tailwindcss`.

## 3. Architecture

```
src/
  app/
    (site)/            site public (layout : header, footer, WhatsApp)
    admin/             back-office protégé (Bloc 2)
    api/               routes serveur : formulaires, devis, audit, booking, webhooks
    sitemap.ts robots.ts llms.txt/
  components/          composants UI du design system
  config/site.ts       paramètres administrables (→ table parametres_site)
  lib/content/         contenu typé, miroir des futures tables
  lib/seo.ts           metadata, JSON-LD
supabase/migrations/   migrations SQL versionnées (Bloc 2)
docs/                  plan, design system, intégrations, recette
```

Séparation : site public / admin / API / base / automatisations (jobs cron + file de tâches réessayables) / services externes (adaptateurs isolés dans `lib/integrations/*`).

## 4. Base de données (Bloc 2)

Tables du §21, avec clés étrangères, index sur email/téléphone normalisés (déduplication prospects), statuts en `enum`, `created_at/updated_at`, `journaux_activite` pour les opérations sensibles. RLS activée partout ; le public ne peut qu'**insérer** via des routes serveur (service role côté serveur uniquement), jamais lire.

## 5. Plan par blocs

| Bloc | Contenu | Tests de sortie |
|---|---|---|
| **1** ✅ | Architecture, design system, site public, SEO de base, pages légales (modèles) | Build, crawl de tous les liens, 1 seul H1/page, 404, sitemap/robots/llms.txt, captures mobile/desktop |
| 2 | Supabase, migrations, RLS, auth, rôles, squelette admin, paramètres du site | Tests RLS (accès anonyme refusé), connexion, permissions |
| 3 | Services, prestations, tarifs administrables (fixe / à partir de / sur devis), portfolio, outils | CRUD admin, affichage public, aucun prix par défaut |
| 4 | Contact + configurateur de devis 5 étapes, moteur de calcul, PDF | Calculs (unitaire), questions dynamiques, PDF, anti-spam |
| 5 | Audit IA : collecte publique autorisée (PageSpeed API, page du site, métadonnées), rapport, PDF | Données indisponibles signalées, pas d'invention |
| 6 | CRM : liste, pipeline, déduplication, notes, historique, export | Doublons, filtres, droits |
| 7 | Google Calendar/Meet, Drive, emails transactionnels, séquences | Créneaux réels, double réservation, désinscription |
| 8 | Analytics first-party, UTM, première/dernière acquisition, consentement cookies | Pas de double comptage, respect du refus |
| 9 | Dashboard + « Analyser avec l'IA », historique | Recommandations liées aux données |
| 10 | Blog SEO/GEO assisté, calendrier éditorial, contrôle SEO, durcissement sécurité, Lighthouse | Brouillon obligatoire, audits Lighthouse |

## 6. Principes non négociables

Aucune coordonnée, aucun client, témoignage, prix ou résultat inventé : paramètres administrables, éléments masqués tant qu'ils sont vides. Aucune intégration simulée : tant qu'un outil n'est pas connecté, le site l'annonce et propose les canaux réels. Secrets uniquement côté serveur.
