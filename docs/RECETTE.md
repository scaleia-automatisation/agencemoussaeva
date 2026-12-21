# Recette

## Bloc 2 — 21/12/2026 (projet Supabase réel)

| Suite | Résultat |
|---|---|
| Build de production (`next build`) | OK, 37 pages générées |
| Non-régression Bloc 1 (`check:links`) | 18 pages, aucun lien cassé, une seule H1 par page, sitemap/robots/llms.txt OK, 404 OK |
| RLS visiteur anonyme (`test:rls`) | 23/23 : contenu publié lisible ; prospects, devis, audits, rendez-vous, emails, consentements, journal, utilisateurs invisibles ; insertion et modification refusées |
| Permissions par rôle (`test-roles.ts`, 3 comptes réels) | 16/16 : admin CRM + paramètres + journal ; commercial sans paramètres, contenu, journal ni auto-promotion ; éditeur sans CRM ; doublon d'email refusé ; projet publié sans accord client refusé ; montant sur un tarif « sur devis » refusé ; double réservation refusée ; dernier admin protégé |
| Recette navigateur (`test-admin-e2e.mjs`) | 10/10 : mauvais mot de passe, connexion, 15 rubriques, validation serveur, paramètre visible immédiatement sur le site puis masqué, journal, déconnexion, menu restreint et refus d'accès pour un commercial |
| Conseiller sécurité Supabase | Aucune alerte sur le code ACP. Une alerte reste sur `public.rls_auto_enable()`, fonction préexistante du projet, non créée par ACP |

Les comptes de recette (`@acp-test.dev`) et les données de test ont été supprimés après la recette.
