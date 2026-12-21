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

## Bloc 3 — 21/12/2026

| Suite | Résultat |
|---|---|
| Build, non-régression (`check:links`, `test:rls`, `test-roles.ts`, `test-admin-e2e.mjs`) | OK : 18 pages sans erreur, RLS 23/23, rôles 15/15 (le contrôle « dernier admin » est sauté car deux admins existaient), admin 10/10 |
| Recette navigateur du catalogue (`test-catalogue-e2e.mjs`) | 15/15 : tarif fixe sans montant refusé ; tarif « à partir de » visible immédiatement sur le site puis retiré ; service créé désactivé (404), puis activé et généré à la demande ; projet publié sans accord client refusé ; projet publié avec filtres puis supprimé ; témoignage sans consentement refusé ; faux PNG refusé ; logo téléversé et affiché ; commercial sans accès au catalogue |
| Bug corrigé pendant la recette | Les formulaires d'administration se vidaient après une erreur de validation : la saisie est désormais conservée |

Données et comptes de recette supprimés après les tests.
