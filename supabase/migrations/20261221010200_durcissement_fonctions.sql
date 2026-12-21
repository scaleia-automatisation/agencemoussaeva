-- Durcissement (conseiller sécurité Supabase) : les fonctions SECURITY DEFINER
-- quittent le schéma exposé par l'API et ne sont plus appelables en RPC.
create schema if not exists prive;
revoke all on schema prive from public;
grant usage on schema prive to authenticated;

alter function public.role_actuel() set schema prive;
alter function public.a_role(public.role_admin[]) set schema prive;
alter function public.est_staff() set schema prive;
alter function public.journaliser() set schema prive;
alter function public.proteger_dernier_admin() set schema prive;

-- Corps réécrits avec les noms qualifiés du nouveau schéma.
create or replace function prive.a_role(roles public.role_admin[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(prive.role_actuel() = any (roles), false)
$$;
create or replace function prive.est_staff() returns boolean
language sql stable security definer set search_path = '' as $$ select prive.role_actuel() is not null $$;

revoke all on function prive.role_actuel(), prive.a_role(public.role_admin[]), prive.est_staff(), prive.journaliser(), prive.proteger_dernier_admin() from public, anon, authenticated;
-- Les politiques RLS s'exécutent avec le rôle de l'appelant : il doit pouvoir évaluer ces fonctions.
grant execute on function prive.role_actuel(), prive.a_role(public.role_admin[]), prive.est_staff() to authenticated;
revoke execute on function public.maj_updated_at() from public, anon, authenticated;
