import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import type { Role } from "./nav";

export interface StaffProfile { id: string; email: string; nom: string | null; role: Role; }

/** Exige un membre actif de l'équipe ; redirige vers la connexion sinon. */
export async function getStaff(): Promise<{ supabase: Awaited<ReturnType<typeof createSessionClient>>; profile: StaffProfile | null }> {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/connexion");
  const { data: profile } = await supabase.from("utilisateurs_admin").select("id, email, nom, role, actif").eq("id", data.user.id).maybeSingle();
  return { supabase, profile: profile && profile.actif ? (profile as StaffProfile) : null };
}

/** Pour les pages et actions réservées : renvoie le profil si le rôle est autorisé. */
export async function requireRole(roles: Role[]) {
  const ctx = await getStaff();
  if (!ctx.profile || !roles.includes(ctx.profile.role)) redirect("/admin?refus=1");
  return ctx as { supabase: typeof ctx.supabase; profile: StaffProfile };
}
