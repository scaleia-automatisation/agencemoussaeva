#!/usr/bin/env bash
# Tests RLS côté visiteur anonyme (clé publique) : le contenu publié est lisible,
# tout le reste est invisible ou refusé.
set -uo pipefail
: "${NEXT_PUBLIC_SUPABASE_URL:?}" ; : "${NEXT_PUBLIC_SUPABASE_ANON_KEY:?}"
base="$NEXT_PUBLIC_SUPABASE_URL/rest/v1"; key="$NEXT_PUBLIC_SUPABASE_ANON_KEY"
fail=0
count() { curl -sS "$base/$1" -H "apikey: $key" -H "Authorization: Bearer $key" | python3 -I -c 'import json,sys; d=json.load(sys.stdin); print(len(d) if isinstance(d,list) else "ERR:"+str(d.get("code")))'; }
expect() { local got; got=$(count "$2"); if [ "$got" = "$3" ] || { [ "$3" = ">0" ] && [ "$got" -gt 0 ] 2>/dev/null; }; then echo "✓ $1 ($got)"; else echo "✗ $1 : attendu $3, obtenu $got"; fail=1; fi; }
expect "anonyme lit les services actifs" "services?select=slug" ">0"
expect "anonyme lit les outils publiés" "outils?select=slug" ">0"
expect "anonyme lit uniquement les paramètres publics" "parametres_site?select=cle&public=eq.false" "0"
for t in prospects entreprises demandes_devis lignes_devis versions_devis audits rapports_audits rendez_vous emails_envoyes consentements interactions_prospects utilisateurs_admin journaux_activite evenements_conversion sessions_analytiques recommandations_ia sequences_email campagnes_email; do
  expect "anonyme ne voit rien dans $t" "$t?select=*" "0"
done
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$base/prospects" -H "apikey: $key" -H "Authorization: Bearer $key" -H "Content-Type: application/json" -d '{"nom_contact":"test-rls","email":"rls@example.invalid"}')
if [ "$code" = "401" ] || [ "$code" = "403" ]; then echo "✓ anonyme ne peut pas créer de prospect ($code)"; else echo "✗ insertion anonyme de prospect : HTTP $code"; fail=1; fi
code=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$base/services?slug=neq.x" -H "apikey: $key" -H "Authorization: Bearer $key" -H "Content-Type: application/json" -H "Prefer: return=representation" -d '{"titre":"pirate"}')
after=$(curl -sS "$base/services?select=titre&titre=eq.pirate" -H "apikey: $key" | python3 -I -c 'import json,sys; print(len(json.load(sys.stdin)))')
if [ "$after" = "0" ]; then echo "✓ anonyme ne peut pas modifier un service (HTTP $code, 0 ligne modifiée)"; else echo "✗ service modifié par un anonyme"; fail=1; fi
exit $fail
