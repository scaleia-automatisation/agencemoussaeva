// Crée (ou promeut) un membre de l'équipe ACP de façon sécurisée.
// Aucun identifiant n'est stocké dans le code : l'email est passé en argument,
// le mot de passe initial est généré aléatoirement et affiché UNE seule fois.
// Usage : npm run admin:create -- email@domaine.sn "Prénom Nom" [admin|commercial|editeur]
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [email, nom, role = "admin"] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage : npm run admin:create -- email@domaine.sn "Prénom Nom" [admin|commercial|editeur]');
  process.exit(1);
}
if (!["admin", "commercial", "editeur"].includes(role)) { console.error("Rôle invalide."); process.exit(1); }
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (.env.local)."); process.exit(1); }

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
// Mot de passe fort : 24 caractères, majuscule + minuscule + chiffre garantis.
const password = "Acp" + randomBytes(18).toString("base64url") + "7";

let userId: string | undefined;
const created = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { nom } });
if (created.error) {
  if (!/already|registered|exists/i.test(created.error.message)) { console.error("Erreur :", created.error.message); process.exit(1); }
  for (let page = 1; !userId; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    if (error || data.users.length === 0) break;
    userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
  }
  if (!userId) { console.error("Compte existant introuvable."); process.exit(1); }
  console.log("Le compte existe déjà : son mot de passe n'est pas modifié.");
} else {
  userId = created.data.user.id;
}

const { error } = await sb.from("utilisateurs_admin").upsert({ id: userId, email, nom: nom ?? null, role, actif: true });
if (error) { console.error("Erreur d'enregistrement du rôle :", error.message); process.exit(1); }

console.log(`\n✓ ${email} est ${role} de l'administration ACP.`);
if (!created.error) {
  console.log("\nMot de passe initial (affiché une seule fois, à changer dès la première connexion dans « Mon compte ») :\n");
  console.log("  " + password + "\n");
}
