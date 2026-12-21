"use server";

import { z } from "zod";
import { aplatir, getCatalogueDevis } from "@/lib/devis/catalogue";
import { estimer, type Estimation } from "@/lib/devis/engine";
import { lienPdf, publierVersion } from "@/lib/devis/versions";
import {
  controlerRobot, verifierQuota, email, enregistrerConsentement, enregistrerProspect, erreursChamps, journaliserFormulaire, lireAcquisition, requis, telephone, txt, urlOpt, type FormState,
} from "@/lib/forms/server";
import { getDevisSettings } from "@/lib/settings";
import { createServiceClient } from "@/lib/supabase/server";

const tailles = ["Indépendant", "2 à 10 personnes", "11 à 50 personnes", "51 à 200 personnes", "Plus de 200 personnes"] as const;
const delais = ["Dès que possible", "Moins d'un mois", "1 à 3 mois", "Plus de 3 mois", "Pas de date précise"] as const;

const reponse = z.union([z.string().trim().max(2000), z.array(z.string().trim().max(120)).max(20)]);
const selection = z.object({
  code: z.string().max(80),
  quantite: z.number().int().min(1).max(10000).optional(),
  options: z.array(z.string().max(80)).max(20).optional(),
  reponses: z.record(z.string().max(40), reponse).optional(),
});
const selectionsSchema = z.array(selection).max(20);

const schema = z.object({
  entreprise: requis(160, "Indiquez le nom de l'entreprise"),
  nom: requis(120, "Indiquez le nom du responsable"),
  email,
  telephone: telephone.refine((v) => v !== "", "Indiquez un numéro de téléphone ou WhatsApp"),
  pays: requis(80, "Indiquez le pays"),
  ville: requis(80, "Indiquez la ville"),
  secteur: requis(120, "Indiquez votre secteur d'activité"),
  site: urlOpt,
  taille: z.enum(tailles, { message: "Choisissez la taille de l'entreprise" }),
  selections: selectionsSchema,
  autre: txt(2000),
  budget: requis(80, "Choisissez une fourchette de budget"),
  delai: z.enum(delais, { message: "Choisissez un délai" }),
  envoi_email: z.boolean(),
  conseiller: z.boolean(),
  consentement_marketing: z.boolean(),
}).refine((d) => d.selections.length > 0 || d.autre !== "", { message: "Choisissez au moins une prestation ou décrivez votre besoin", path: ["selections"] });

export type DevisResultat = FormState & { reference?: string; pdf?: string | null; estimation?: Estimation };

/** Aperçu de l'estimation pour l'étape 5. Calculé côté serveur à partir de la grille administrable. */
export async function estimerDevis(raw: unknown): Promise<Estimation | null> {
  const p = selectionsSchema.safeParse(raw);
  if (!p.success) return null;
  return estimer(aplatir(await getCatalogueDevis()), p.data);
}

export async function envoyerDevis(_: DevisResultat | undefined, fd: FormData): Promise<DevisResultat> {
  const robot = controlerRobot(fd, 8000);
  if (robot) return { error: robot };
  let brut: unknown;
  try { brut = JSON.parse(String(fd.get("donnees") ?? "")); } catch { return { error: "Données illisibles. Rechargez la page et réessayez." }; }
  const p = schema.safeParse(brut);
  if (!p.success) return erreursChamps(p.error);
  const d = p.data;
  const quota = await verifierQuota("devis", { max: 4, secondes: 900 });
  if (quota) return { error: quota };

  const [groupes, reglages] = await Promise.all([getCatalogueDevis(), getDevisSettings()]);
  if (!reglages.fourchettes.includes(d.budget)) return { error: "Fourchette de budget inconnue.", fieldErrors: { budget: "Choisissez une fourchette proposée" } };
  const catalogue = aplatir(groupes);
  const selections = d.selections.filter((s) => catalogue.some((c) => c.code === s.code));
  const est = estimer(catalogue, selections);
  if (d.autre) est.a_confirmer.push(`Autre besoin : ${d.autre.slice(0, 300)}`);
  const acquisition = lireAcquisition(fd);
  const noms = selections.map((s) => catalogue.find((c) => c.code === s.code)!.nom);

  try {
    const prospect = await enregistrerProspect({
      nom_contact: d.nom, email: d.email, telephone: d.telephone, pays: d.pays, ville: d.ville, secteur: d.secteur,
      entreprise: { nom: d.entreprise, site_web: d.site || null, secteur: d.secteur, pays: d.pays, ville: d.ville, taille: d.taille },
      services_demandes: noms, budget: d.budget, formulaire_id: "devis", consentement_marketing: d.consentement_marketing, acquisition,
    });

    const db = createServiceClient();
    const { data: dem, error } = await db.from("demandes_devis").insert({
      prospect_id: prospect.id,
      // Toujours une validation humaine avant tout devis définitif.
      statut: "nouveau",
      reponses: {
        entreprise: { nom: d.entreprise, site: d.site, taille: d.taille, secteur: d.secteur, pays: d.pays, ville: d.ville },
        besoins: selections.map((s) => ({ code: s.code, nom: catalogue.find((c) => c.code === s.code)!.nom, quantite: s.quantite ?? null, options: s.options ?? [], reponses: s.reponses ?? {} })),
        autre: d.autre || null,
        souhaits: { envoi_email: d.envoi_email, conseiller: d.conseiller },
      },
      budget_annonce: d.budget,
      delai_souhaite: d.delai,
      hypotheses: est.hypotheses,
      a_confirmer: est.a_confirmer,
      conditions: reglages.conditions || null,
      source: acquisition.utm?.utm_source ?? acquisition.source ?? "direct",
    }).select("id, reference").single();
    if (error || !dem) throw new Error(error?.message);

    if (est.lignes.length) {
      const ins = await db.from("lignes_devis").insert(est.lignes.map((l, i) => ({
        demande_id: dem.id, prestation_id: l.prestation_id, libelle: l.libelle, quantite: l.quantite,
        prix_unitaire: l.chiffree ? l.prix_unitaire : 0, type_frais: l.type_frais, remise_pct: l.remise_pct, ordre: i,
      })));
      if (ins.error) throw new Error(ins.error.message);
    }

    const v = await publierVersion(dem.id, { estimatif: true, auteurId: null });
    await journaliserFormulaire(prospect.id, "devis", `Demande de devis ${dem.reference}`, { reference: dem.reference, page: acquisition.page, budget: d.budget, delai: d.delai });
    await db.from("evenements_conversion").insert({ nom: "quote_requested", prospect_id: prospect.id, formulaire_id: "devis", page: acquisition.page ?? null, proprietes: { reference: dem.reference } });
    if (d.consentement_marketing) await enregistrerConsentement(prospect.id, d.email, true, "devis");
    return { ok: true, reference: dem.reference, pdf: await lienPdf(v.chemin), estimation: est };
  } catch (e) {
    console.error("[devis]", e);
    return { error: "Votre demande n'a pas pu être enregistrée. Réessayez dans un instant ou contactez-nous par WhatsApp." };
  }
}
