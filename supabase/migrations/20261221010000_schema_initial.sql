-- ════════════════════════════════════════════════════════════════════════
-- ACP — Schéma initial (Bloc 2)
-- Tables, relations, index, contraintes, rôles, RLS, journalisation, stockage.
-- Principe : RLS activée sur TOUTES les tables. Le public (anon) ne lit que
-- le contenu publié et n'écrit jamais directement : les formulaires passent
-- par les routes serveur (clé secrète, validation, limitation de débit).
-- ════════════════════════════════════════════════════════════════════════

create extension if not exists btree_gist with schema extensions;
create extension if not exists citext with schema extensions;

-- ───────────── Types ─────────────
create type public.role_admin as enum ('admin', 'commercial', 'editeur');
create type public.pole as enum ('marketing-acquisition', 'web-applications', 'ia-performance');
create type public.mode_tarif as enum ('devis', 'a_partir_de', 'fixe');
create type public.type_frais as enum ('unique', 'installation', 'mensuel');
create type public.statut_prospect as enum ('nouveau', 'qualifie', 'rendez_vous', 'proposition_envoyee', 'negociation', 'gagne', 'perdu');
create type public.statut_devis as enum ('nouveau', 'a_etudier', 'en_preparation', 'en_attente_validation', 'envoye', 'en_negociation', 'accepte', 'refuse', 'archive');
create type public.statut_audit as enum ('en_attente', 'collecte', 'analyse', 'a_valider', 'valide', 'envoye', 'erreur');
create type public.statut_rdv as enum ('confirme', 'annule', 'honore', 'absent');
create type public.statut_article as enum ('brouillon', 'programme', 'publie');
create type public.statut_email as enum ('programme', 'envoye', 'delivre', 'ouvert', 'clique', 'rebond', 'plainte', 'erreur', 'annule');
create type public.type_consentement as enum ('marketing_email', 'cookies_mesure', 'cookies_publicite');

-- ───────────── Fonctions utilitaires ─────────────
create or replace function public.maj_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────── Administration ─────────────
create table public.utilisateurs_admin (
  id uuid primary key references auth.users (id) on delete cascade,
  email extensions.citext not null unique,
  nom text,
  role public.role_admin not null default 'commercial',
  actif boolean not null default true,
  derniere_connexion timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Rôle de l'utilisateur connecté (null si non membre de l'équipe ou désactivé).
create or replace function public.role_actuel() returns public.role_admin
language sql stable security definer set search_path = '' as $$
  select u.role from public.utilisateurs_admin u where u.id = auth.uid() and u.actif
$$;
create or replace function public.a_role(roles public.role_admin[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.role_actuel() = any (roles), false)
$$;
create or replace function public.est_staff() returns boolean
language sql stable security definer set search_path = '' as $$ select public.role_actuel() is not null $$;
revoke execute on function public.role_actuel(), public.a_role(public.role_admin[]), public.est_staff() from anon;

create table public.parametres_site (
  cle text primary key,
  valeur jsonb not null,
  public boolean not null default false,
  description text,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.utilisateurs_admin (id) on delete set null
);

create table public.journaux_activite (
  id bigint generated always as identity primary key,
  acteur_id uuid,
  action text not null,
  cible_table text not null,
  cible_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index on public.journaux_activite (created_at desc);
create index on public.journaux_activite (cible_table, cible_id);

-- Journalisation automatique des opérations sensibles.
create or replace function public.journaliser() returns trigger
language plpgsql security definer set search_path = '' as $$
declare cible text;
begin
  cible := coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'cle', to_jsonb(old) ->> 'cle');
  insert into public.journaux_activite (acteur_id, action, cible_table, cible_id, details)
  values (auth.uid(), lower(tg_op), tg_table_name, cible,
          case when tg_op = 'DELETE' then jsonb_build_object('avant', to_jsonb(old))
               when tg_op = 'UPDATE' then jsonb_build_object('avant', to_jsonb(old), 'apres', to_jsonb(new))
               else jsonb_build_object('apres', to_jsonb(new)) end);
  return coalesce(new, old);
end $$;

-- ───────────── Catalogue : services, prestations, tarifs ─────────────
create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  pole public.pole not null,
  nav_label text not null,
  titre text not null,
  seo_titre text not null,
  seo_description text not null,
  intro text not null,
  probleme text not null,
  benefices text[] not null default '{}',
  livrables text[] not null default '{}',
  public_cible text[] not null default '{}',
  etapes jsonb not null default '[]',
  faq jsonb not null default '[]',
  image_url text,
  ordre int not null default 0,
  actif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.prestations (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services (id) on delete cascade,
  code text not null unique,
  nom text not null,
  resume text not null,
  documents jsonb not null default '[]',
  ordre int not null default 0,
  actif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.prestations (service_id);

create table public.tarifs (
  id uuid primary key default gen_random_uuid(),
  prestation_id uuid not null references public.prestations (id) on delete cascade,
  libelle text not null default 'Tarif de base',
  mode public.mode_tarif not null default 'devis',
  montant numeric(14, 0) check (montant is null or montant >= 0),
  devise text not null default 'XOF',
  type_frais public.type_frais not null default 'unique',
  unite text,
  options jsonb not null default '[]',
  remise_max_pct numeric(5, 2) not null default 0 check (remise_max_pct between 0 and 100),
  actif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Un montant n'existe que s'il a été réellement défini : jamais pour « sur devis ».
  constraint tarif_coherent check ((mode = 'devis' and montant is null) or (mode <> 'devis' and montant is not null))
);
create index on public.tarifs (prestation_id);

-- ───────────── Portfolio, outils, témoignages ─────────────
create table public.projets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nom text not null,
  image_url text,
  secteur text,
  categories text[] not null default '{}',
  resume text,
  contexte text,
  objectif text,
  probleme text,
  solution text,
  technologies text[] not null default '{}',
  resultats_verifies text[] not null default '{}',
  url text,
  accord_client boolean not null default false,
  publie boolean not null default false,
  ordre int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projet_publie_avec_accord check (not publie or accord_client)
);

create table public.outils (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nom text not null,
  logo_url text,
  categorie text not null,
  description text not null,
  usage text not null,
  publie boolean not null default true,
  ordre int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.temoignages (
  id uuid primary key default gen_random_uuid(),
  auteur text not null,
  fonction text,
  entreprise text,
  citation text not null,
  consentement_obtenu boolean not null default false,
  preuve_consentement text,
  publie boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint temoignage_consenti check (not publie or consentement_obtenu)
);

-- ───────────── Blog ─────────────
create table public.categories_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nom text not null
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  titre text not null,
  extrait text,
  corps text not null default '',
  categorie_id uuid references public.categories_articles (id) on delete set null,
  statut public.statut_article not null default 'brouillon',
  publie_le timestamptz,
  seo jsonb not null default '{}',
  image_url text,
  image_alt text,
  auteur_id uuid references public.utilisateurs_admin (id) on delete set null,
  verifie_par uuid references public.utilisateurs_admin (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Aucune publication sans vérification humaine.
  constraint article_verifie check (statut = 'brouillon' or verifie_par is not null)
);
create index on public.articles (statut, publie_le desc);

-- ───────────── Analytics & acquisition ─────────────
create table public.formulaires (
  id text primary key, -- identifiant unique stable : contact, devis, audit, rendez_vous…
  nom text not null,
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.campagnes_acquisition (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  source text,
  medium text,
  utm_campaign text unique,
  budget numeric(14, 0),
  debut date,
  fin date,
  created_at timestamptz not null default now()
);

create table public.sessions_analytiques (
  id uuid primary key default gen_random_uuid(),
  visiteur_id uuid not null,
  debut timestamptz not null default now(),
  fin timestamptz,
  page_entree text,
  referent text,
  source text,
  medium text,
  campagne text,
  utm jsonb not null default '{}',
  appareil text,
  pays text,
  consentement_mesure boolean not null default false
);
create index on public.sessions_analytiques (visiteur_id);
create index on public.sessions_analytiques (debut desc);

-- ───────────── CRM ─────────────
create table public.entreprises (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  site_web text,
  secteur text,
  pays text,
  ville text,
  taille text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence public.seq_prospect;
create table public.prospects (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('PR-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.seq_prospect')::text, 5, '0')),
  entreprise_id uuid references public.entreprises (id) on delete set null,
  nom_contact text not null,
  email extensions.citext,
  telephone text,
  telephone_normalise text generated always as (nullif(regexp_replace(coalesce(telephone, ''), '\D', '', 'g'), '')) stored,
  pays text,
  ville text,
  secteur text,
  services_demandes text[] not null default '{}',
  budget text,
  source text,
  premiere_page text,
  derniere_page text,
  premiere_acquisition jsonb not null default '{}',
  derniere_acquisition jsonb not null default '{}',
  campagne_utm text,
  formulaire_id text references public.formulaires (id) on delete set null,
  statut public.statut_prospect not null default 'nouveau',
  responsable_id uuid references public.utilisateurs_admin (id) on delete set null,
  notes text,
  consentement_marketing boolean not null default false,
  valeur_estimee numeric(14, 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prospect_contactable check (email is not null or telephone is not null)
);
-- Déduplication : un email ou un téléphone ne correspond qu'à un seul prospect.
create unique index prospects_email_unique on public.prospects (email) where email is not null;
create unique index prospects_tel_unique on public.prospects (telephone_normalise) where telephone_normalise is not null;
create index on public.prospects (statut);
create index on public.prospects (created_at desc);
create index on public.prospects (entreprise_id);
create index on public.prospects (responsable_id);

create table public.interactions_prospects (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects (id) on delete cascade,
  type text not null, -- note, appel, email, whatsapp, formulaire, statut…
  contenu text,
  donnees jsonb not null default '{}',
  auteur_id uuid references public.utilisateurs_admin (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.interactions_prospects (prospect_id, created_at desc);

create table public.evenements_conversion (
  id bigint generated always as identity primary key,
  nom text not null, -- page_view, cta_click, form_start, quote_requested…
  session_id uuid references public.sessions_analytiques (id) on delete set null,
  prospect_id uuid references public.prospects (id) on delete set null,
  formulaire_id text references public.formulaires (id) on delete set null,
  page text,
  cta text,
  proprietes jsonb not null default '{}',
  cle_dedup text unique, -- empêche le double comptage
  created_at timestamptz not null default now()
);
create index on public.evenements_conversion (nom, created_at desc);
create index on public.evenements_conversion (session_id);

-- ───────────── Devis ─────────────
create sequence public.seq_devis;
create table public.demandes_devis (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('DEV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.seq_devis')::text, 5, '0')),
  prospect_id uuid not null references public.prospects (id) on delete restrict,
  statut public.statut_devis not null default 'nouveau',
  reponses jsonb not null default '{}',
  budget_annonce text,
  delai_souhaite text,
  montant_installation numeric(14, 0),
  montant_mensuel numeric(14, 0),
  hypotheses text[] not null default '{}',
  a_confirmer text[] not null default '{}',
  conditions text,
  commentaire_interne text,
  source text,
  version_courante int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.demandes_devis (statut, created_at desc);
create index on public.demandes_devis (prospect_id);

create table public.lignes_devis (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null references public.demandes_devis (id) on delete cascade,
  prestation_id uuid references public.prestations (id) on delete set null,
  libelle text not null,
  quantite numeric(10, 2) not null default 1 check (quantite > 0),
  prix_unitaire numeric(14, 0) not null default 0 check (prix_unitaire >= 0),
  type_frais public.type_frais not null default 'unique',
  remise_pct numeric(5, 2) not null default 0 check (remise_pct between 0 and 100),
  ordre int not null default 0
);
create index on public.lignes_devis (demande_id);

create table public.versions_devis (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid not null references public.demandes_devis (id) on delete cascade,
  numero int not null,
  contenu jsonb not null,
  pdf_chemin text,
  envoye_le timestamptz,
  canal_envoi text,
  cree_par uuid references public.utilisateurs_admin (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (demande_id, numero)
);

-- ───────────── Audits ─────────────
create sequence public.seq_audit;
create table public.audits (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('AUD-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.seq_audit')::text, 5, '0')),
  prospect_id uuid not null references public.prospects (id) on delete restrict,
  statut public.statut_audit not null default 'en_attente',
  donnees_saisies jsonb not null default '{}',
  donnees_collectees jsonb not null default '{}',
  erreurs jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.audits (statut, created_at desc);

create table public.rapports_audits (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits (id) on delete cascade,
  version int not null default 1,
  contenu jsonb not null,
  pdf_chemin text,
  valide_par uuid references public.utilisateurs_admin (id) on delete set null,
  valide_le timestamptz,
  created_at timestamptz not null default now(),
  unique (audit_id, version)
);

-- ───────────── Rendez-vous ─────────────
create table public.rendez_vous (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.prospects (id) on delete restrict,
  debut timestamptz not null,
  fin timestamptz not null,
  statut public.statut_rdv not null default 'confirme',
  fuseau_visiteur text,
  google_event_id text unique,
  lien_meet text,
  jeton_gestion uuid not null default gen_random_uuid() unique,
  rappels_envoyes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rdv_duree check (fin > debut),
  -- Aucune double réservation : deux rendez-vous confirmés ne peuvent pas se chevaucher.
  constraint rdv_sans_chevauchement exclude using gist (tstzrange(debut, fin) with &&) where (statut = 'confirme')
);
create index on public.rendez_vous (debut);

-- ───────────── Emails ─────────────
create table public.sequences_email (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  declencheur text not null, -- audit_demande, devis_demande, rdv_cree, prospect_inactif
  etapes jsonb not null default '[]', -- [{delai_heures, sujet, corps}]
  exige_consentement boolean not null default false,
  actif boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campagnes_email (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  sujet text not null,
  corps text not null,
  segment jsonb not null default '{}',
  programmee_le timestamptz,
  statut text not null default 'brouillon',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.emails_envoyes (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid references public.prospects (id) on delete set null,
  sequence_id uuid references public.sequences_email (id) on delete set null,
  campagne_id uuid references public.campagnes_email (id) on delete set null,
  etape int,
  destinataire extensions.citext not null,
  sujet text not null,
  statut public.statut_email not null default 'programme',
  programme_pour timestamptz,
  fournisseur_id text,
  cle_idempotence text not null unique, -- évite les doublons d'envoi
  tentatives int not null default 0,
  derniere_erreur text,
  ouvert_le timestamptz,
  clique_le timestamptz,
  created_at timestamptz not null default now()
);
create index on public.emails_envoyes (statut, programme_pour);
create index on public.emails_envoyes (prospect_id);

-- ───────────── Consentements & IA ─────────────
create table public.consentements (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid references public.prospects (id) on delete cascade,
  email extensions.citext,
  type public.type_consentement not null,
  accorde boolean not null,
  source text not null, -- formulaire, bandeau cookies, lien de désinscription
  preuve jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.consentements (prospect_id, type, created_at desc);
create index on public.consentements (email, type, created_at desc);

create table public.recommandations_ia (
  id uuid primary key default gen_random_uuid(),
  periode_debut timestamptz not null,
  periode_fin timestamptz not null,
  donnees_source jsonb not null,
  resume text,
  contenu jsonb not null,
  modele text,
  cree_par uuid references public.utilisateurs_admin (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ───────────── Triggers updated_at & journalisation ─────────────
do $$
declare t text;
begin
  foreach t in array array['utilisateurs_admin','services','prestations','tarifs','projets','outils','temoignages','articles','entreprises','prospects','demandes_devis','audits','rendez_vous','sequences_email','campagnes_email'] loop
    execute format('create trigger maj_updated_at before update on public.%I for each row execute function public.maj_updated_at()', t);
  end loop;
  foreach t in array array['utilisateurs_admin','parametres_site','services','prestations','tarifs','demandes_devis','versions_devis','rapports_audits','sequences_email','campagnes_email'] loop
    execute format('create trigger journal after insert or update or delete on public.%I for each row execute function public.journaliser()', t);
  end loop;
end $$;

-- Un administrateur ne peut pas se retirer lui-même ses droits (évite de perdre le dernier admin).
create or replace function public.proteger_dernier_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'DELETE' and old.role = 'admin') or (tg_op = 'UPDATE' and old.role = 'admin' and (new.role <> 'admin' or not new.actif)) then
    if (select count(*) from public.utilisateurs_admin where role = 'admin' and actif and id <> old.id) = 0 then
      raise exception 'Impossible : il doit rester au moins un administrateur actif.';
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger proteger_dernier_admin before update or delete on public.utilisateurs_admin
for each row execute function public.proteger_dernier_admin();

-- ════════════════════════════ RLS ════════════════════════════
do $$
declare t text;
begin
  foreach t in array array['utilisateurs_admin','parametres_site','journaux_activite','services','prestations','tarifs','projets','outils','temoignages','categories_articles','articles','formulaires','campagnes_acquisition','sessions_analytiques','entreprises','prospects','interactions_prospects','evenements_conversion','demandes_devis','lignes_devis','versions_devis','audits','rapports_audits','rendez_vous','sequences_email','campagnes_email','emails_envoyes','consentements','recommandations_ia'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
  end loop;
end $$;

-- Contenu public : lecture du contenu publié uniquement.
create policy "public lit services actifs" on public.services for select to anon, authenticated using (actif);
create policy "public lit prestations actives" on public.prestations for select to anon, authenticated
  using (actif and exists (select 1 from public.services s where s.id = service_id and s.actif));
create policy "public lit tarifs actifs" on public.tarifs for select to anon, authenticated
  using (actif and exists (select 1 from public.prestations p where p.id = prestation_id and p.actif));
create policy "public lit projets publiés" on public.projets for select to anon, authenticated using (publie);
create policy "public lit outils publiés" on public.outils for select to anon, authenticated using (publie);
create policy "public lit témoignages publiés" on public.temoignages for select to anon, authenticated using (publie and consentement_obtenu);
create policy "public lit catégories" on public.categories_articles for select to anon, authenticated using (true);
create policy "public lit articles publiés" on public.articles for select to anon, authenticated using (statut = 'publie' and publie_le <= now());
create policy "public lit paramètres publics" on public.parametres_site for select to anon, authenticated using (public);

-- Contenu : édition par administrateurs et éditeurs.
do $$
declare t text;
begin
  foreach t in array array['services','prestations','tarifs','projets','outils','temoignages','categories_articles','articles'] loop
    execute format('create policy "équipe lit tout" on public.%I for select to authenticated using (public.est_staff())', t);
    execute format($p$create policy "éditeurs modifient" on public.%I for all to authenticated
      using (public.a_role(array['admin','editeur']::public.role_admin[]))
      with check (public.a_role(array['admin','editeur']::public.role_admin[]))$p$, t);
  end loop;
end $$;

-- CRM, devis, audits, rendez-vous, emails : administrateurs et commerciaux.
do $$
declare t text;
begin
  foreach t in array array['entreprises','prospects','interactions_prospects','demandes_devis','lignes_devis','versions_devis','audits','rapports_audits','rendez_vous','sequences_email','campagnes_email','emails_envoyes','consentements'] loop
    execute format($p$create policy "commerciaux gèrent" on public.%I for all to authenticated
      using (public.a_role(array['admin','commercial']::public.role_admin[]))
      with check (public.a_role(array['admin','commercial']::public.role_admin[]))$p$, t);
  end loop;
end $$;

-- Analytics : lecture par toute l'équipe, écriture par les routes serveur uniquement.
do $$
declare t text;
begin
  foreach t in array array['formulaires','campagnes_acquisition','sessions_analytiques','evenements_conversion','recommandations_ia'] loop
    execute format('create policy "équipe lit" on public.%I for select to authenticated using (public.est_staff())', t);
  end loop;
end $$;
create policy "admins gèrent campagnes" on public.campagnes_acquisition for all to authenticated
  using (public.a_role(array['admin','commercial']::public.role_admin[])) with check (public.a_role(array['admin','commercial']::public.role_admin[]));
create policy "admins gèrent formulaires" on public.formulaires for all to authenticated
  using (public.a_role(array['admin']::public.role_admin[])) with check (public.a_role(array['admin']::public.role_admin[]));
create policy "équipe crée recommandations" on public.recommandations_ia for insert to authenticated with check (public.est_staff());

-- Paramètres : lecture équipe, écriture administrateurs.
create policy "équipe lit paramètres" on public.parametres_site for select to authenticated using (public.est_staff());
create policy "admins modifient paramètres" on public.parametres_site for all to authenticated
  using (public.a_role(array['admin']::public.role_admin[])) with check (public.a_role(array['admin']::public.role_admin[]));

-- Utilisateurs : chacun voit sa fiche ; seuls les administrateurs gèrent l'équipe.
create policy "voir sa fiche" on public.utilisateurs_admin for select to authenticated using (id = auth.uid() or public.a_role(array['admin']::public.role_admin[]));
create policy "admins gèrent l'équipe" on public.utilisateurs_admin for all to authenticated
  using (public.a_role(array['admin']::public.role_admin[])) with check (public.a_role(array['admin']::public.role_admin[]));

-- Journal : lecture administrateurs ; écriture uniquement par la fonction journaliser().
create policy "admins lisent le journal" on public.journaux_activite for select to authenticated using (public.a_role(array['admin']::public.role_admin[]));

-- ════════════════════════════ Stockage ════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('medias', 'medias', true, 5242880, array['image/png','image/jpeg','image/webp','image/avif','image/svg+xml']),
  ('documents', 'documents', false, 20971520, array['application/pdf'])
on conflict (id) do nothing;

create policy "public lit médias" on storage.objects for select to anon, authenticated using (bucket_id = 'medias');
create policy "éditeurs gèrent médias" on storage.objects for all to authenticated
  using (bucket_id = 'medias' and public.a_role(array['admin','editeur']::public.role_admin[]))
  with check (bucket_id = 'medias' and public.a_role(array['admin','editeur']::public.role_admin[]));
create policy "commerciaux lisent documents" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and public.a_role(array['admin','commercial']::public.role_admin[]));
