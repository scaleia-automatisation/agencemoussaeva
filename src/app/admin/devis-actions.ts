"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/app/admin/actions";
import { requireRole } from "@/lib/admin/auth";
import { publierVersion } from "@/lib/devis/versions";

const VENTE = ["admin", "commercial"] as const;
const statutsDevis = ["nouveau", "a_etudier", "en_preparation", "en_attente_validation", "envoye", "en_negociation", "accepte", "refuse", "archive"] as const;

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const form = (f: FormData) => Object.fromEntries([...f.keys()].map((k) => [k, String(f.get(k))]));
const nombre = (min: number, max: number, msg: string) =>
  z.string().trim().transform((v) => Number(v.replace(/\s/g, "").replace(",", "."))).pipe(z.number({ message: msg }).min(min, msg).max(max, msg));
function erreurs(e: z.ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const i of e.issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { error: "Certains champs sont invalides.", fieldErrors };
}
const refresh = (id: string) => { revalidatePath(`/admin/devis/${id}`); revalidatePath("/admin/devis"); };

const demandeSchema = z.object({
  id: z.string().uuid(),
  statut: z.enum(statutsDevis),
  conditions: z.string().trim().max(4000),
  commentaire_interne: z.string().trim().max(4000),
  hypotheses: z.string().max(4000),
  a_confirmer: z.string().max(4000),
});

export async function majDemande(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...VENTE]);
  const p = demandeSchema.safeParse(form(fd));
  if (!p.success) return erreurs(p.error);
  const { id, ...d } = p.data;
  const { error } = await supabase.from("demandes_devis").update({
    statut: d.statut, conditions: d.conditions || null, commentaire_interne: d.commentaire_interne || null,
    hypotheses: lines(d.hypotheses), a_confirmer: lines(d.a_confirmer),
  }).eq("id", id);
  if (error) return { error: "Enregistrement refusé. Vérifiez vos droits." };
  refresh(id);
  return { ok: true };
}

const ligneSchema = z.object({
  demande_id: z.string().uuid(),
  id: z.string().optional(),
  prestation_id: z.string().optional(),
  libelle: z.string().trim().min(1, "Libellé obligatoire").max(200),
  quantite: nombre(0.01, 100000, "Quantité invalide"),
  prix_unitaire: nombre(0, 1e11, "Prix invalide"),
  type_frais: z.enum(["unique", "installation", "mensuel"]),
  remise_pct: nombre(0, 100, "Remise entre 0 et 100 %"),
});

export async function enregistrerLigne(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireRole([...VENTE]);
  const p = ligneSchema.safeParse(form(fd));
  if (!p.success) return erreurs(p.error);
  const { id, demande_id, prestation_id, ...d } = p.data;
  const prestation = prestation_id && /^[0-9a-f-]{36}$/.test(prestation_id) ? prestation_id : null;

  // Remise : plafonnée par le tarif de la prestation, sauf pour un administrateur.
  if (prestation && d.remise_pct > 0 && profile.role !== "admin") {
    const { data: t } = await supabase.from("tarifs").select("remise_max_pct").eq("prestation_id", prestation).eq("actif", true);
    const max = Math.max(0, ...(t ?? []).map((x) => Number(x.remise_max_pct)));
    if (d.remise_pct > max) return { error: `Remise limitée à ${max} % pour cette prestation.`, fieldErrors: { remise_pct: `${max} % maximum` } };
  }

  const row = { ...d, prix_unitaire: Math.round(d.prix_unitaire), prestation_id: prestation };
  const res = id
    ? await supabase.from("lignes_devis").update(row).eq("id", id).eq("demande_id", demande_id)
    : await supabase.from("lignes_devis").insert({ ...row, demande_id, ordre: 1000 + Math.floor(Date.now() / 1000) % 100000 });
  if (res.error) return { error: "Enregistrement refusé. Vérifiez vos droits." };
  refresh(demande_id);
  return { ok: true };
}

export async function supprimerLigne(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...VENTE]);
  const id = z.string().uuid().safeParse(fd.get("id")), dem = String(fd.get("demande_id"));
  if (!id.success) return { error: "Ligne introuvable." };
  if (fd.get("confirmer") !== "on") return { error: "Cochez la case pour confirmer la suppression." };
  const { error } = await supabase.from("lignes_devis").delete().eq("id", id.data);
  if (error) return { error: "Suppression refusée." };
  refresh(dem);
  return { ok: true };
}

export async function genererVersion(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireRole([...VENTE]);
  const id = z.string().uuid().safeParse(fd.get("demande_id"));
  if (!id.success) return { error: "Demande introuvable." };
  // Contrôle d'accès par la RLS avant d'utiliser la clé de service pour le PDF.
  const { data } = await supabase.from("demandes_devis").select("id").eq("id", id.data).maybeSingle();
  if (!data) return { error: "Demande introuvable ou accès refusé." };
  try {
    await publierVersion(id.data, { estimatif: fd.get("definitif") !== "on", auteurId: profile.id });
  } catch (e) {
    console.error("[devis] version", e);
    return { error: "La génération du PDF a échoué. Réessayez." };
  }
  refresh(id.data);
  return { ok: true };
}

const envoiSchema = z.object({ version_id: z.string().uuid(), demande_id: z.string().uuid(), canal: z.enum(["email", "whatsapp", "main_propre"]) });

/** Enregistre un envoi fait par l'équipe (l'envoi automatique par email arrive au Bloc 7). */
export async function marquerEnvoye(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...VENTE]);
  const p = envoiSchema.safeParse(form(fd));
  if (!p.success) return { error: "Choisissez le canal d'envoi." };
  const v = await supabase.from("versions_devis").update({ envoye_le: new Date().toISOString(), canal_envoi: p.data.canal }).eq("id", p.data.version_id).eq("demande_id", p.data.demande_id);
  if (v.error) return { error: "Enregistrement refusé." };
  await supabase.from("demandes_devis").update({ statut: "envoye" }).eq("id", p.data.demande_id).in("statut", ["nouveau", "a_etudier", "en_preparation", "en_attente_validation"]);
  refresh(p.data.demande_id);
  return { ok: true };
}
