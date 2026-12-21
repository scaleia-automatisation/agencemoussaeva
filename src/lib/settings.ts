import { unstable_cache } from "next/cache";
import { z } from "zod";
import { site } from "@/config/site";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

/** Schémas des paramètres administrables (table parametres_site). Chaîne vide = non renseigné. */
const opt = z.string().trim().max(300).nullable().transform((v) => (v ? v : null));
export const settingsSchemas = {
  identite: z.object({ nom: z.string().trim().min(1).max(60), nom_complet: z.string().trim().min(1).max(120), signature: z.string().trim().max(160), signature_secondaire: z.string().trim().max(160), logo_url: opt }),
  contact: z.object({
    email: z.string().trim().email("Email invalide").nullable().or(z.literal("").transform(() => null)),
    telephone: opt,
    whatsapp: z.string().trim().regex(/^\d{8,15}$/, "Numéro WhatsApp : chiffres uniquement, avec l'indicatif (ex. 221770000000)").nullable().or(z.literal("").transform(() => null)),
    rue: opt, ville: opt, pays: opt, horaires: opt,
  }),
  reseaux_sociaux: z.object({
    linkedin: z.string().trim().url().nullable().or(z.literal("").transform(() => null)),
    facebook: z.string().trim().url().nullable().or(z.literal("").transform(() => null)),
    instagram: z.string().trim().url().nullable().or(z.literal("").transform(() => null)),
    tiktok: z.string().trim().url().nullable().or(z.literal("").transform(() => null)),
    youtube: z.string().trim().url().nullable().or(z.literal("").transform(() => null)),
  }),
  legal: z.object({ raison_sociale: opt, forme_juridique: opt, rccm: opt, ninea: opt, directeur_publication: opt, hebergeur: opt }),
  devis: z.object({
    fourchettes_budget: z.string().transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean)).pipe(z.array(z.string().max(80)).min(1, "Au moins une fourchette").max(12)),
    validite_jours: z.string().trim().transform((v) => (v === "" ? null : Number(v))).pipe(z.number().int("Nombre entier").min(1).max(365).nullable()),
    conditions_par_defaut: z.string().trim().max(2000),
  }),
} as const;
export type SettingsKey = keyof typeof settingsSchemas;

export interface SiteSettings {
  contact: { email: string | null; phone: string | null; whatsapp: string | null; street: string | null; city: string | null; country: string | null; openingHours: string | null };
  social: { label: string; href: string }[];
  legal: { companyName: string | null; form: string | null; rccm: string | null; ninea: string | null; director: string | null; host: string | null };
  logoUrl: string | null;
}

/** Valeurs de repli : variables d'environnement (Bloc 1). */
function fromEnv(): SiteSettings {
  return { contact: { ...site.contact }, social: [...site.social], legal: { ...site.legal }, logoUrl: null };
}

type Row = { cle: string; valeur: Record<string, string | null> };

async function load(): Promise<SiteSettings> {
  const base = fromEnv();
  if (!supabaseConfigured) return base;
  try {
    const { data, error } = await createPublicClient().from("parametres_site").select("cle, valeur").eq("public", true);
    if (error || !data) return base;
    const get = (cle: string) => (data as Row[]).find((r) => r.cle === cle)?.valeur ?? {};
    const c = get("contact"), l = get("legal"), r = get("reseaux_sociaux"), id = get("identite");
    const pick = (db: string | null | undefined, env: string | null) => db || env;
    const labels = { linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" } as const;
    const dbSocial = (Object.keys(labels) as (keyof typeof labels)[]).filter((k) => r[k]).map((k) => ({ label: labels[k], href: r[k]! }));
    return {
      contact: {
        email: pick(c.email, base.contact.email), phone: pick(c.telephone, base.contact.phone), whatsapp: pick(c.whatsapp, base.contact.whatsapp),
        street: pick(c.rue, base.contact.street), city: pick(c.ville, base.contact.city), country: pick(c.pays, base.contact.country), openingHours: pick(c.horaires, base.contact.openingHours),
      },
      social: dbSocial.length ? dbSocial : base.social,
      legal: {
        companyName: pick(l.raison_sociale, base.legal.companyName), form: pick(l.forme_juridique, base.legal.form), rccm: pick(l.rccm, base.legal.rccm),
        ninea: pick(l.ninea, base.legal.ninea), director: pick(l.directeur_publication, base.legal.director), host: pick(l.hebergeur, base.legal.host),
      },
      logoUrl: id.logo_url ?? null,
    };
  } catch {
    return base; // Base injoignable : le site reste en ligne avec les valeurs de repli.
  }
}

export const SETTINGS_TAG = "parametres-site";

/** Paramètres du configurateur de devis (fourchettes de budget en FCFA, validité, conditions). */
export interface DevisSettings { fourchettes: string[]; validiteJours: number | null; conditions: string }
const devisParDefaut: DevisSettings = { fourchettes: ["À définir ensemble"], validiteJours: null, conditions: "" };
async function loadDevis(): Promise<DevisSettings> {
  if (!supabaseConfigured) return devisParDefaut;
  try {
    const { data } = await createPublicClient().from("parametres_site").select("valeur").eq("cle", "devis").maybeSingle();
    const v = (data?.valeur ?? {}) as { fourchettes_budget?: string[]; validite_jours?: number | null; conditions_par_defaut?: string };
    return {
      fourchettes: Array.isArray(v.fourchettes_budget) && v.fourchettes_budget.length ? v.fourchettes_budget : devisParDefaut.fourchettes,
      validiteJours: typeof v.validite_jours === "number" ? v.validite_jours : null,
      conditions: typeof v.conditions_par_defaut === "string" ? v.conditions_par_defaut : "",
    };
  } catch {
    return devisParDefaut;
  }
}
export const getDevisSettings = unstable_cache(loadDevis, ["parametres-devis"], { revalidate: 300, tags: ["parametres-site"] });
export const getSiteSettings = unstable_cache(load, ["parametres-site"], { revalidate: 300, tags: [SETTINGS_TAG] });

export { whatsappHref } from "./whatsapp";
