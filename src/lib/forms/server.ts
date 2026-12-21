import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Socle commun des formulaires publics (contact, devis, puis audit et rendez-vous).
 * Le navigateur n'écrit jamais en base : tout passe ici, validé par zod, avec anti-spam et quota.
 */

export type FormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

export const txt = (max = 200) => z.string().trim().max(max, `${max} caractères maximum`);
export const requis = (max = 200, msg = "Champ obligatoire") => txt(max).min(1, msg);
export const telephone = txt(30).refine((v) => v === "" || /^\+?[\d\s().-]{8,20}$/.test(v), "Numéro invalide (8 chiffres minimum, indicatif accepté)");
export const email = z.string().trim().toLowerCase().max(160).email("Adresse email invalide");
export const urlOpt = txt(200).transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v)).refine((v) => v === "" || z.string().url().safeParse(v).success, "Adresse de site invalide");

export function erreursChamps(e: z.ZodError): FormState {
  const fieldErrors: Record<string, string> = {};
  for (const i of e.issues) {
    const k = i.path.join(".");
    if (!fieldErrors[k]) fieldErrors[k] = i.message;
  }
  return { error: "Certains champs sont à corriger.", fieldErrors };
}

/** Adresse IP hachée : sert au quota sans conserver l'adresse en clair. */
async function empreinteClient() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "inconnue";
  return createHash("sha256").update(`acp:${ip}`).digest("hex").slice(0, 32);
}

/** Anti-spam : champ piège invisible et délai minimal de remplissage. Renvoie un message d'erreur, ou null. */
export function controlerRobot(fd: FormData, delaiMinMs = 2500): string | null {
  if (String(fd.get("site_web_confirmation") ?? "") !== "") return "Envoi refusé.";
  const debut = Number(fd.get("_debut"));
  if (!Number.isFinite(debut) || Date.now() - debut < delaiMinMs) return "Envoi trop rapide. Patientez quelques secondes puis réessayez.";
  return null;
}

/**
 * Quota par client (adresse IP hachée), partagé entre instances via la base.
 * Appelé après la validation : une saisie à corriger ne consomme pas le quota.
 */
export async function verifierQuota(form: string, { max = 5, secondes = 600 } = {}): Promise<string | null> {
  const cle = `${form}:${await empreinteClient()}`;
  const { data, error } = await createServiceClient().rpc("consommer_quota", { p_cle: cle, p_max: max, p_secondes: secondes });
  if (error) return "Service momentanément indisponible. Réessayez dans un instant.";
  if (data !== true) return "Trop de demandes envoyées. Réessayez dans quelques minutes ou contactez-nous par WhatsApp.";
  return null;
}

type Acquisition = { page?: string; source?: string; utm?: Record<string, string> };
export function lireAcquisition(fd: FormData): Acquisition {
  try {
    const raw = JSON.parse(String(fd.get("_acquisition") ?? "{}"));
    const s = (v: unknown, n = 200) => (typeof v === "string" ? v.slice(0, n) : undefined);
    const utm: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (s(raw?.utm?.[k])) utm[k] = s(raw.utm[k])!;
    return { page: s(raw?.page), source: s(raw?.source, 80), utm };
  } catch {
    return {};
  }
}

export interface ProspectEntree {
  nom_contact: string;
  email: string | null;
  telephone: string | null;
  entreprise?: { nom: string; site_web?: string | null; secteur?: string | null; pays?: string | null; ville?: string | null; taille?: string | null } | null;
  pays?: string | null;
  ville?: string | null;
  secteur?: string | null;
  services_demandes?: string[];
  budget?: string | null;
  formulaire_id: string;
  consentement_marketing: boolean;
  acquisition: Acquisition;
}

/**
 * Crée ou complète le prospect. Déduplication par email puis par téléphone (index uniques en base) :
 * un visiteur qui revient enrichit sa fiche, sans écraser ce qui existe.
 */
export async function enregistrerProspect(p: ProspectEntree): Promise<{ id: string; reference: string }> {
  const db = createServiceClient();
  const tel = p.telephone ? p.telephone.replace(/\D/g, "") : null;

  let existant: { id: string; reference: string; entreprise_id: string | null; services_demandes: string[]; consentement_marketing: boolean } | null = null;
  const champs = "id, reference, entreprise_id, services_demandes, consentement_marketing";
  if (p.email) existant = (await db.from("prospects").select(champs).eq("email", p.email).maybeSingle()).data;
  if (!existant && tel) existant = (await db.from("prospects").select(champs).eq("telephone_normalise", tel).maybeSingle()).data;

  let entreprise_id = existant?.entreprise_id ?? null;
  if (p.entreprise?.nom) {
    const e = { nom: p.entreprise.nom, site_web: p.entreprise.site_web || null, secteur: p.entreprise.secteur || null, pays: p.entreprise.pays || null, ville: p.entreprise.ville || null, taille: p.entreprise.taille || null };
    if (entreprise_id) await db.from("entreprises").update(e).eq("id", entreprise_id);
    else entreprise_id = (await db.from("entreprises").insert(e).select("id").single()).data?.id ?? null;
  }

  const page = p.acquisition.page ?? null;
  const touche = { page, source: p.acquisition.source ?? null, ...p.acquisition.utm, date: new Date().toISOString() };
  const commun = {
    entreprise_id,
    derniere_page: page,
    derniere_acquisition: touche,
    formulaire_id: p.formulaire_id,
    ...(p.pays ? { pays: p.pays } : {}),
    ...(p.ville ? { ville: p.ville } : {}),
    ...(p.secteur ? { secteur: p.secteur } : {}),
    ...(p.budget ? { budget: p.budget } : {}),
  };

  if (existant) {
    const services = [...new Set([...(existant.services_demandes ?? []), ...(p.services_demandes ?? [])])];
    await db.from("prospects").update({
      ...commun,
      services_demandes: services,
      // Un consentement déjà donné n'est jamais retiré par un formulaire ; le retrait passe par la désinscription.
      consentement_marketing: existant.consentement_marketing || p.consentement_marketing,
      ...(p.email ? { email: p.email } : {}),
      ...(p.telephone ? { telephone: p.telephone } : {}),
    }).eq("id", existant.id);
    return { id: existant.id, reference: existant.reference };
  }

  const { data, error } = await db.from("prospects").insert({
    ...commun,
    nom_contact: p.nom_contact,
    email: p.email,
    telephone: p.telephone,
    services_demandes: p.services_demandes ?? [],
    source: p.acquisition.utm?.utm_source ?? p.acquisition.source ?? "direct",
    premiere_page: page,
    premiere_acquisition: touche,
    campagne_utm: p.acquisition.utm?.utm_campaign ?? null,
    consentement_marketing: p.consentement_marketing,
  }).select("id, reference").single();
  if (error || !data) throw new Error(`Création du prospect impossible : ${error?.message}`);
  return data;
}

export async function journaliserFormulaire(prospectId: string, formulaire: string, contenu: string, donnees: Record<string, unknown>) {
  const db = createServiceClient();
  await db.from("interactions_prospects").insert({ prospect_id: prospectId, type: "formulaire", contenu, donnees: { formulaire, ...donnees } });
  await db.from("evenements_conversion").insert({ nom: "form_submit", prospect_id: prospectId, formulaire_id: formulaire, page: (donnees.page as string) ?? null });
}

export async function enregistrerConsentement(prospectId: string, adresse: string | null, accorde: boolean, source: string) {
  await createServiceClient().from("consentements").insert({
    prospect_id: prospectId, email: adresse, type: "marketing_email", accorde, source,
    preuve: { formulaire: source, date: new Date().toISOString(), texte: "J'accepte de recevoir des conseils et actualités d'ACP par email. Désinscription possible à tout moment." },
  });
}
