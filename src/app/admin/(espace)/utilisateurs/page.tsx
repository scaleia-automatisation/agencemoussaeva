import { majUtilisateur } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/forms";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Utilisateurs et sécurité" };

const dt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar" });

export default async function UsersPage() {
  const { supabase, profile } = await requireRole(["admin"]);
  const [{ data: users }, { data: journal }] = await Promise.all([
    supabase.from("utilisateurs_admin").select("id, email, nom, role, actif, derniere_connexion").order("created_at"),
    supabase.from("journaux_activite").select("id, action, cible_table, cible_id, created_at, acteur_id").order("created_at", { ascending: false }).limit(40),
  ]);
  const nomDe = (id: string | null) => users?.find((u) => u.id === id)?.email ?? (id ? "Compte supprimé" : "Système / script");

  return (
    <>
      <h1 className="text-3xl">Utilisateurs et sécurité</h1>
      <section className="mt-8 rounded-2xl border border-trait bg-white p-6 sm:p-8" aria-labelledby="equipe">
        <h2 id="equipe" className="text-xl">Équipe</h2>
        <p className="mt-1 text-sm text-ardoise">Administrateur : tout. Commercial : CRM, devis, audits, rendez-vous, emails. Éditeur : services, projets, outils, blog, SEO. Un nouveau membre se crée avec <code className="rounded bg-brume px-1">npm run admin:create</code> (voir README).</p>
        <ul className="mt-6 divide-y divide-trait">
          {users?.map((u) => (
            <li key={u.id} className="py-4">
              <ActionForm action={majUtilisateur} submitLabel="Mettre à jour" successLabel="Mis à jour." className="grid items-end gap-4 md:grid-cols-[1fr_auto_auto]">
                <input type="hidden" name="id" value={u.id} />
                <div>
                  <p className="font-medium">{u.nom ?? u.email}{u.id === profile.id && <span className="text-ardoise"> (vous)</span>}</p>
                  <p className="text-sm text-ardoise">{u.email}. Dernière connexion : {u.derniere_connexion ? dt.format(new Date(u.derniere_connexion)) : "jamais"}</p>
                </div>
                <label className="text-sm">Rôle
                  <select name="role" defaultValue={u.role} className="ml-2 rounded-lg border border-trait bg-white px-2 py-2">
                    <option value="admin">Administrateur</option><option value="commercial">Commercial</option><option value="editeur">Éditeur</option>
                  </select>
                </label>
                <label className="text-sm">Statut
                  <select name="actif" defaultValue={String(u.actif)} className="ml-2 rounded-lg border border-trait bg-white px-2 py-2">
                    <option value="true">Actif</option><option value="false">Désactivé</option>
                  </select>
                </label>
              </ActionForm>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border border-trait bg-white p-6 sm:p-8" aria-labelledby="journal">
        <h2 id="journal" className="text-xl">Journal des opérations sensibles</h2>
        <p className="mt-1 text-sm text-ardoise">Modifications des utilisateurs, paramètres, services, tarifs, devis, rapports et emails. 40 dernières entrées.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-ardoise"><tr><th className="py-2 font-medium">Date (Dakar)</th><th className="font-medium">Auteur</th><th className="font-medium">Action</th><th className="font-medium">Table</th></tr></thead>
            <tbody className="divide-y divide-trait">
              {journal?.map((j) => (
                <tr key={j.id}><td className="py-2 tabular-nums">{dt.format(new Date(j.created_at))}</td><td>{nomDe(j.acteur_id)}</td><td>{j.action}</td><td>{j.cible_table}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
