-- Bloc 4 : formulaires publics et configurateur de devis.
-- Les formulaires publics n'écrivent jamais directement en base : le serveur valide, limite
-- le débit, puis écrit avec la clé de service. Aucune politique d'insertion n'est ouverte à anon.

-- ───────────── Limitation de débit partagée entre instances ─────────────
create table if not exists prive.quotas_requetes (
  cle text not null,
  fenetre timestamptz not null,
  compte int not null default 0,
  primary key (cle, fenetre)
);
alter table prive.quotas_requetes enable row level security;
alter table prive.quotas_requetes force row level security;

-- Consomme une unité du quota `cle` sur une fenêtre glissante fixe de `secondes`.
-- Renvoie vrai si la requête est autorisée.
create or replace function prive.consommer_quota(p_cle text, p_max int, p_secondes int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fenetre timestamptz := to_timestamp(floor(extract(epoch from now()) / p_secondes) * p_secondes);
  v_compte int;
begin
  insert into prive.quotas_requetes as q (cle, fenetre, compte) values (p_cle, v_fenetre, 1)
  on conflict (cle, fenetre) do update set compte = q.compte + 1
  returning compte into v_compte;
  -- Ménage opportuniste des fenêtres expirées.
  if random() < 0.02 then
    delete from prive.quotas_requetes where fenetre < now() - interval '1 day';
  end if;
  return v_compte <= p_max;
end;
$$;
revoke all on function prive.consommer_quota(text, int, int) from public, anon, authenticated;
grant usage on schema prive to service_role;
grant execute on function prive.consommer_quota(text, int, int) to service_role;

-- Exposée à l'API via un enveloppe publique réservée au rôle de service.
create or replace function public.consommer_quota(p_cle text, p_max int, p_secondes int)
returns boolean
language sql
security invoker
set search_path = ''
as $$ select prive.consommer_quota(p_cle, p_max, p_secondes) $$;
revoke all on function public.consommer_quota(text, int, int) from public, anon, authenticated;
grant execute on function public.consommer_quota(text, int, int) to service_role;

-- ───────────── Paramètres du devis : valeurs par défaut enrichies ─────────────
update public.parametres_site
set valeur = valeur
  || jsonb_build_object('conditions_par_defaut', coalesce(valeur->'conditions_par_defaut', to_jsonb(''::text)))
  || jsonb_build_object('validite_jours', coalesce(valeur->'validite_jours', 'null'::jsonb))
where cle = 'devis';

-- Les PDF de devis vont dans le compartiment privé « documents » existant (lecture : admin et commercial).
