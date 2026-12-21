// Génère la migration de données initiales à partir du contenu typé du Bloc 1.
// Usage : node scripts/generate-seed.ts > supabase/migrations/20261221010100_donnees_initiales.sql
import { services } from "../src/lib/content/services.ts";
import { tools } from "../src/lib/content/collections.ts";

const s = (v: string | null | undefined) => (v == null ? "null" : `'${v.replace(/'/g, "''")}'`);
const arr = (a: string[]) => `array[${a.map(s).join(",")}]::text[]`;
const json = (o: unknown) => `${s(JSON.stringify(o))}::jsonb`;
const out: string[] = ["-- Données initiales ACP (générées par scripts/generate-seed.ts). Aucune valeur inventée : coordonnées et prix vides.", "begin;"];

const params: [string, unknown, boolean, string][] = [
  ["identite", { nom: "ACP", nom_complet: "Agence de Croissance & Performance", signature: "Développez votre activité. Accélérez votre croissance.", signature_secondaire: "Plus de croissance. Moins de contraintes. Plus de performance.", logo_url: null }, true, "Nom, signatures et logo"],
  ["contact", { email: null, telephone: null, whatsapp: null, rue: null, ville: "Dakar", pays: "Sénégal", horaires: null }, true, "Coordonnées publiques"],
  ["reseaux_sociaux", { linkedin: null, facebook: null, instagram: null, tiktok: null, youtube: null }, true, "Liens des réseaux sociaux"],
  ["legal", { raison_sociale: null, forme_juridique: null, rccm: null, ninea: null, directeur_publication: null, hebergeur: null }, true, "Informations légales"],
  ["devis", { fourchettes_budget: ["Moins de 100 000 FCFA", "100 000 à 250 000 FCFA", "250 000 à 500 000 FCFA", "500 000 à 1 000 000 FCFA", "Plus de 1 000 000 FCFA", "À définir ensemble"], validite_jours: null }, true, "Paramètres du configurateur de devis"],
  ["rendez_vous", { duree_minutes: 30, fuseau: "Africa/Dakar", delai_min_heures: 24, jours: [1, 2, 3, 4, 5], plage_debut: "09:00", plage_fin: "17:00", meet_actif: false }, false, "Disponibilités des appels découverte"],
];
for (const [cle, valeur, pub, desc] of params)
  out.push(`insert into public.parametres_site (cle, valeur, public, description) values (${s(cle)}, ${json(valeur)}, ${pub}, ${s(desc)}) on conflict (cle) do nothing;`);

for (const [id, nom] of [["contact", "Formulaire de contact"], ["devis", "Configurateur de devis"], ["audit", "Audit gratuit"], ["rendez_vous", "Réservation d'appel découverte"]])
  out.push(`insert into public.formulaires (id, nom) values (${s(id)}, ${s(nom)}) on conflict (id) do nothing;`);

services.forEach((sv, i) => {
  out.push(`insert into public.services (slug, pole, nav_label, titre, seo_titre, seo_description, intro, probleme, benefices, livrables, public_cible, etapes, faq, ordre, actif) values (${s(sv.slug)}, ${s(sv.pole)}, ${s(sv.navLabel)}, ${s(sv.title)}, ${s(sv.seoTitle)}, ${s(sv.seoDescription)}, ${s(sv.intro)}, ${s(sv.problem)}, ${arr(sv.benefits)}, ${arr(sv.deliverables)}, ${arr(sv.audience)}, ${json(sv.process)}, ${json(sv.faq)}, ${i}, ${sv.active}) on conflict (slug) do nothing;`);
  sv.prestations.forEach((p, j) => {
    out.push(`insert into public.prestations (service_id, code, nom, resume, ordre, actif) select id, ${s(p.id)}, ${s(p.name)}, ${s(p.summary)}, ${j}, ${p.active} from public.services where slug = ${s(sv.slug)} on conflict (code) do nothing;`);
    out.push(`insert into public.tarifs (prestation_id, mode) select id, 'devis' from public.prestations where code = ${s(p.id)} and not exists (select 1 from public.tarifs t join public.prestations x on x.id = t.prestation_id where x.code = ${s(p.id)});`);
  });
});

tools.forEach((t, i) =>
  out.push(`insert into public.outils (slug, nom, logo_url, categorie, description, usage, publie, ordre) values (${s(t.slug)}, ${s(t.name)}, null, ${s(t.category)}, ${s(t.description)}, ${s(t.usage)}, ${t.published}, ${i}) on conflict (slug) do nothing;`),
);
out.push("commit;");
console.log(out.join("\n"));
