#!/usr/bin/env bash
# Applique une ou plusieurs migrations SQL au projet Supabase via l'API de gestion,
# et les enregistre dans supabase_migrations.schema_migrations (compatible CLI Supabase).
# Usage : SUPABASE_ACCESS_TOKEN=… SUPABASE_PROJECT_REF=… scripts/db-apply.sh supabase/migrations/*.sql
set -euo pipefail
: "${SUPABASE_ACCESS_TOKEN:?SUPABASE_ACCESS_TOKEN manquant}"
: "${SUPABASE_PROJECT_REF:?SUPABASE_PROJECT_REF manquant}"
api="https://api.supabase.com/v1/projects/${SUPABASE_PROJECT_REF}/database/query"
q() { python3 -I -c 'import json,sys; print(json.dumps({"query": sys.stdin.read()}))' | curl -sS -X POST "$api" -H "Authorization: Bearer ${SUPABASE_ACCESS_TOKEN}" -H "Content-Type: application/json" --data-binary @-; }
echo "create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);" | q >/dev/null
for f in "$@"; do
  base=$(basename "$f" .sql); version=${base%%_*}; name=${base#*_}
  done_already=$(echo "select count(*) as n from supabase_migrations.schema_migrations where version = '$version';" | q | python3 -I -c 'import json,sys; print(json.load(sys.stdin)[0]["n"])')
  if [ "$done_already" != "0" ]; then echo "= $base (déjà appliquée)"; continue; fi
  out=$( { cat "$f"; echo; echo "insert into supabase_migrations.schema_migrations (version, name) values ('$version', '$name');"; } | q )
  if echo "$out" | grep -q '"message"'; then echo "✗ $base"; echo "$out"; exit 1; fi
  echo "✓ $base"
done
