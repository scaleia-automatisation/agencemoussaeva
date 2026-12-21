-- La protection du dernier administrateur s'applique aux actions faites depuis
-- l'application (utilisateur connecté). Les opérations d'exploitation (suppression
-- d'un compte par la clé de service ou la console Supabase) restent possibles.
create or replace function prive.proteger_dernier_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if (tg_op = 'DELETE' and old.role = 'admin') or (tg_op = 'UPDATE' and old.role = 'admin' and (new.role <> 'admin' or not new.actif)) then
    if (select count(*) from public.utilisateurs_admin where role = 'admin' and actif and id <> old.id) = 0 then
      raise exception 'Impossible : il doit rester au moins un administrateur actif.';
    end if;
  end if;
  return coalesce(new, old);
end $$;
revoke all on function prive.proteger_dernier_admin() from public, anon, authenticated;
