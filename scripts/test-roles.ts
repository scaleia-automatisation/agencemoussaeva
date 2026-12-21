// Vérifie les permissions de chaque rôle via la RLS, avec de vrais comptes de recette.
// Usage : RECETTE_ADMIN_PWD=… RECETTE_COMMERCIAL_PWD=… RECETTE_EDITEUR_PWD=… node --env-file=.env.local scripts/test-roles.ts
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
let fail = 0;
const check = (ok: boolean, label: string) => { console.log(`${ok ? "✓" : "✗"} ${label}`); if (!ok) fail = 1; };

async function as(role: string) {
  const sb = createClient(url, anon, { auth: { persistSession: false } });
  const { error } = await sb.auth.signInWithPassword({ email: `recette-${role}@acp-test.dev`, password: process.env[`RECETTE_${role.toUpperCase()}_PWD`]! });
  if (error) throw new Error(`Connexion ${role} : ${error.message}`);
  return sb;
}

const admin = await as("admin"), commercial = await as("commercial"), editeur = await as("editeur");

// Admin : CRM complet, paramètres
const p = await admin.from("prospects").insert({ nom_contact: "Prospect recette", email: "prospect-recette@acp-test.dev", formulaire_id: "contact" }).select("id, reference").single();
check(!p.error && /^PR-\d{4}-\d{5}$/.test(p.data!.reference), "admin crée un prospect (référence unique générée)");
const dup = await admin.from("prospects").insert({ nom_contact: "Doublon", email: "PROSPECT-RECETTE@acp-test.dev" });
check(!!dup.error, "doublon d'email refusé (insensible à la casse)");
check(!(await admin.from("parametres_site").update({ description: "Coordonnées publiques" }).eq("cle", "contact")).error, "admin modifie les paramètres");
check(((await admin.from("journaux_activite").select("id").limit(1)).data?.length ?? 0) > 0, "admin lit le journal d'activité");

// Commercial : CRM oui, paramètres et contenu non
check(((await commercial.from("prospects").select("id").eq("id", p.data!.id)).data?.length ?? 0) === 1, "commercial voit les prospects");
const cu = await commercial.from("parametres_site").update({ description: "pirate" }).eq("cle", "contact").select();
check((cu.data?.length ?? 0) === 0, "commercial ne peut pas modifier les paramètres");
const cs = await commercial.from("services").update({ titre: "pirate" }).eq("slug", "acquisition-developpement-commercial").select();
check((cs.data?.length ?? 0) === 0, "commercial ne peut pas modifier un service");
check(((await commercial.from("journaux_activite").select("id")).data?.length ?? 0) === 0, "commercial ne lit pas le journal");
const esc = await commercial.from("utilisateurs_admin").update({ role: "admin" }).eq("email", "recette-commercial@acp-test.dev").select();
check((esc.data?.length ?? 0) === 0, "commercial ne peut pas s'attribuer le rôle admin");

// Éditeur : contenu oui, CRM non
check(((await editeur.from("prospects").select("id")).data?.length ?? 0) === 0, "éditeur ne voit pas les prospects");
const es = await editeur.from("outils").update({ ordre: 0 }).eq("slug", "openai").select();
check((es.data?.length ?? 0) === 1, "éditeur modifie un outil");
const ei = await editeur.from("prospects").insert({ nom_contact: "x", email: "x@acp-test.dev" });
check(!!ei.error, "éditeur ne peut pas créer de prospect");

// Contraintes métier
const proj = await editeur.from("projets").insert({ slug: "recette", nom: "Recette", publie: true, accord_client: false });
check(!!proj.error, "un projet ne peut pas être publié sans accord client");
const tarif = await editeur.from("tarifs").update({ montant: 1000 }).eq("mode", "devis").select();
check(!!tarif.error || (tarif.data?.length ?? 0) === 0, "un tarif « sur devis » ne peut pas porter de montant");

// Double réservation
const t0 = new Date(Date.now() + 7 * 864e5); t0.setUTCHours(10, 0, 0, 0);
const t1 = new Date(t0.getTime() + 30 * 60e3), t2 = new Date(t0.getTime() + 15 * 60e3), t3 = new Date(t0.getTime() + 45 * 60e3);
const r1 = await admin.from("rendez_vous").insert({ prospect_id: p.data!.id, debut: t0.toISOString(), fin: t1.toISOString() }).select("id").single();
const r2 = await admin.from("rendez_vous").insert({ prospect_id: p.data!.id, debut: t2.toISOString(), fin: t3.toISOString() });
check(!r1.error && !!r2.error, "deux rendez-vous qui se chevauchent sont refusés");

// Dernier administrateur
const self = await admin.from("utilisateurs_admin").select("id").eq("email", "recette-admin@acp-test.dev").single();
const others = await admin.from("utilisateurs_admin").select("id").eq("role", "admin").eq("actif", true);
if ((others.data?.length ?? 0) === 1) {
  const demote = await admin.from("utilisateurs_admin").update({ role: "commercial" }).eq("id", self.data!.id);
  check(!!demote.error, "le dernier administrateur actif ne peut pas être rétrogradé");
}

// Nettoyage
await admin.from("rendez_vous").delete().eq("prospect_id", p.data!.id);
await admin.from("prospects").delete().eq("id", p.data!.id);
process.exit(fail);
