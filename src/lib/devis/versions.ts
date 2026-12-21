import { site } from "@/config/site";
import { totaux, type LigneCalculee } from "@/lib/devis/engine";
import { genererPdf } from "@/lib/devis/pdf";
import { getDevisSettings, getSiteSettings } from "@/lib/settings";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Fige l'état courant d'une demande de devis en une nouvelle version numérotée, avec son PDF
 * stocké dans le compartiment privé « documents ». Les versions précédentes restent intactes.
 */
export async function publierVersion(demandeId: string, { estimatif, auteurId }: { estimatif: boolean; auteurId: string | null }) {
  const db = createServiceClient();
  const { data: dem, error } = await db
    .from("demandes_devis")
    .select("id, reference, version_courante, hypotheses, a_confirmer, conditions, prospects(nom_contact, email, telephone, ville, pays, entreprises(nom))")
    .eq("id", demandeId)
    .single();
  if (error || !dem) throw new Error(`Demande introuvable : ${error?.message}`);
  const { data: rows } = await db.from("lignes_devis").select("prestation_id, libelle, quantite, prix_unitaire, type_frais, remise_pct, ordre").eq("demande_id", demandeId).order("ordre");

  // Une ligne à 0 issue d'un tarif « sur devis » reste « à chiffrer » tant qu'un prix n'a pas été saisi.
  const lignes: LigneCalculee[] = (rows ?? []).map((r) => ({
    prestation_id: r.prestation_id, libelle: r.libelle, quantite: Number(r.quantite), prix_unitaire: Number(r.prix_unitaire),
    type_frais: r.type_frais, remise_pct: Number(r.remise_pct), chiffree: Number(r.prix_unitaire) > 0, minimum: false,
  }));
  const t = totaux(lignes);
  const [settings, devis] = await Promise.all([getSiteSettings(), getDevisSettings()]);
  const p = dem.prospects as unknown as { nom_contact: string; email: string | null; telephone: string | null; ville: string | null; pays: string | null; entreprises: { nom: string } | null };
  const c = settings.contact, l = settings.legal;
  const numero = dem.version_courante + 1;
  const date = new Date();

  const contenu = {
    lignes, ...t, hypotheses: dem.hypotheses, a_confirmer: dem.a_confirmer, conditions: dem.conditions,
    client: { entreprise: p.entreprises?.nom ?? null, contact: p.nom_contact, email: p.email, telephone: p.telephone, ville: p.ville, pays: p.pays },
  };
  const pdf = await genererPdf({
    reference: dem.reference, version: numero, date, estimatif, ...contenu,
    validiteJours: devis.validiteJours,
    acp: {
      nom: site.name, nomComplet: site.legalName, email: c.email, telephone: c.phone,
      adresse: [c.street, c.city, c.country].filter(Boolean).join(", ") || null,
      legal: [l.companyName, l.form, l.rccm && `RCCM ${l.rccm}`, l.ninea && `NINEA ${l.ninea}`].filter(Boolean).join("  |  ") || null,
    },
  });

  const chemin = `devis/${dem.reference}/v${numero}.pdf`;
  const up = await db.storage.from("documents").upload(chemin, pdf, { contentType: "application/pdf", upsert: false });
  if (up.error) throw new Error(`Téléversement du PDF impossible : ${up.error.message}`);
  const ins = await db.from("versions_devis").insert({ demande_id: demandeId, numero, contenu: { ...contenu, estimatif }, pdf_chemin: chemin, cree_par: auteurId });
  if (ins.error) throw new Error(`Version non enregistrée : ${ins.error.message}`);
  const chiffre = lignes.some((x) => x.chiffree);
  await db.from("demandes_devis").update({
    version_courante: numero,
    montant_installation: chiffre ? t.total_unique : null,
    montant_mensuel: t.total_mensuel > 0 ? t.total_mensuel : null,
  }).eq("id", demandeId);
  return { numero, chemin };
}

/** Lien de téléchargement temporaire d'un PDF privé. */
export async function lienPdf(chemin: string, secondes = 3600) {
  const { data } = await createServiceClient().storage.from("documents").createSignedUrl(chemin, secondes, { download: chemin.split("/").slice(-2).join("-") });
  return data?.signedUrl ?? null;
}
