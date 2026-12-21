"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/admin/auth";
import { SETTINGS_TAG, settingsSchemas, type SettingsKey } from "@/lib/settings";
import { createSessionClient } from "@/lib/supabase/server";

export type ActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } | undefined;

// Limitation simple des tentatives de connexion (par IP, en mémoire de l'instance).
// Supabase Auth applique en plus ses propres limites côté serveur.
const attempts = new Map<string, { n: number; until: number }>();
function tooMany(ip: string) {
  const now = Date.now(), a = attempts.get(ip);
  if (!a || a.until < now) { attempts.set(ip, { n: 1, until: now + 15 * 60_000 }); return false; }
  a.n += 1;
  return a.n > 8;
}

const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(200), suite: z.string().optional() });

export async function connexion(_: ActionState, form: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Renseignez un email valide et votre mot de passe." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (tooMany(ip)) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (error) return { error: "Email ou mot de passe incorrect." };
  const { data } = await supabase.auth.getUser();
  if (data.user) await supabase.from("utilisateurs_admin").update({ derniere_connexion: new Date().toISOString() }).eq("id", data.user.id);
  const suite = parsed.data.suite?.startsWith("/admin") ? parsed.data.suite : "/admin";
  redirect(suite);
}

export async function deconnexion() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/connexion");
}

export async function majParametres(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase, profile } = await requireRole(["admin"]);
  const cle = form.get("cle") as SettingsKey;
  const schema = settingsSchemas[cle];
  if (!schema) return { error: "Rubrique inconnue." };
  const raw = Object.fromEntries([...form.entries()].filter(([k]) => k !== "cle").map(([k, v]) => [k, String(v)]));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] = i.message;
    return { error: "Certains champs sont invalides.", fieldErrors };
  }
  const { error } = await supabase.from("parametres_site").update({ valeur: parsed.data, updated_by: profile.id, updated_at: new Date().toISOString() }).eq("cle", cle);
  if (error) return { error: "Enregistrement refusé. Vérifiez vos droits." };
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

const userSchema = z.object({ id: z.string().uuid(), role: z.enum(["admin", "commercial", "editeur"]), actif: z.enum(["true", "false"]) });

export async function majUtilisateur(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole(["admin"]);
  const parsed = userSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Données invalides." };
  const { error } = await supabase.from("utilisateurs_admin").update({ role: parsed.data.role, actif: parsed.data.actif === "true" }).eq("id", parsed.data.id);
  if (error) return { error: error.message.includes("administrateur actif") ? "Il doit rester au moins un administrateur actif." : "Modification refusée." };
  revalidatePath("/admin/utilisateurs");
  return { ok: true };
}

const pwdSchema = z.object({
  password: z.string().min(12, "12 caractères minimum").regex(/[a-z]/, "Ajoutez une minuscule").regex(/[A-Z]/, "Ajoutez une majuscule").regex(/\d/, "Ajoutez un chiffre"),
  confirmation: z.string(),
}).refine((d) => d.password === d.confirmation, { message: "Les deux mots de passe ne correspondent pas", path: ["confirmation"] });

export async function changerMotDePasse(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireRole(["admin", "commercial", "editeur"]);
  const parsed = pwdSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Changement refusé : " + error.message };
  return { ok: true };
}
