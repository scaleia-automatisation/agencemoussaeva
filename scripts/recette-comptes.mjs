// Crée ou supprime les comptes de recette (admin, commercial, éditeur) pour les tests navigateur.
// Usage : node --env-file=.env.local scripts/recette-comptes.mjs creer FICHIER_ENV | supprimer
import { randomBytes } from "node:crypto";
import { writeFileSync, chmodSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const roles = ["admin", "commercial", "editeur"];
const [cmd, out] = process.argv.slice(2);
const { data: { users } } = await db.auth.admin.listUsers({ perPage: 1000 });
for (const role of roles) {
  const email = `recette-${role}@acp-test.dev`;
  const old = users.find((u) => u.email === email);
  if (old) await db.auth.admin.deleteUser(old.id);
}
if (cmd === "creer") {
  const lines = [];
  for (const role of roles) {
    const email = `recette-${role}@acp-test.dev`;
    const pwd = randomBytes(18).toString("base64url") + "Aa1";
    const { data, error } = await db.auth.admin.createUser({ email, password: pwd, email_confirm: true });
    if (error) throw error;
    const up = await db.from("utilisateurs_admin").upsert({ id: data.user.id, email, nom: `Recette ${role}`, role, actif: true });
    if (up.error) throw up.error;
    lines.push(`RECETTE_${role.toUpperCase()}_PWD=${pwd}`);
  }
  writeFileSync(out, lines.join("\n") + "\n"); chmodSync(out, 0o600);
  console.log("Comptes de recette créés.");
} else console.log("Comptes de recette supprimés.");
