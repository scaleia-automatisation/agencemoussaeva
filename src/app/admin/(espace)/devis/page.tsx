import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";
import { fcfa } from "@/lib/devis/engine";
import { couleurStatut, libellesStatut } from "@/lib/devis/statuts";

export const metadata = { title: "Demandes de devis" };

type Ligne = {
  id: string; reference: string; statut: string; created_at: string; budget_annonce: string | null; source: string | null;
  montant_installation: number | null; montant_mensuel: number | null; reponses: { besoins?: { nom: string }[] };
  prospects: { nom_contact: string; email: string | null; telephone: string | null; entreprises: { nom: string } | null } | null;
};

export default async function AdminDevis({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string }> }) {
  const { supabase } = await requireRole(["admin", "commercial"]);
  const { statut, q } = await searchParams;
  let req = supabase
    .from("demandes_devis")
    .select("id, reference, statut, created_at, budget_annonce, source, montant_installation, montant_mensuel, reponses, prospects(nom_contact, email, telephone, entreprises(nom))")
    .order("created_at", { ascending: false })
    .limit(200);
  if (statut && statut in libellesStatut) req = req.eq("statut", statut);
  else req = req.neq("statut", "archive");
  if (q) req = req.ilike("reference", `%${q.replace(/[%_]/g, "")}%`);
  const { data, error } = await req;
  const rows = (data ?? []) as unknown as Ligne[];
  const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Dakar" });

  return (
    <>
      <PageTitle title="Demandes de devis" text="Chaque demande du configurateur arrive ici avec son estimation. Rien n'est envoyé au client sans votre validation." />
      <form className="mt-6 flex flex-wrap items-end gap-3" role="search">
        <label className="text-sm">Statut
          <select name="statut" defaultValue={statut ?? ""} className="mt-1 block rounded-xl border border-trait bg-white px-3 py-2">
            <option value="">Tous (hors archivés)</option>
            {Object.entries(libellesStatut).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="text-sm">Référence
          <input name="q" defaultValue={q ?? ""} placeholder="DEV-2026-…" className="mt-1 block rounded-xl border border-trait bg-white px-3 py-2" />
        </label>
        <button className="btn btn-light !min-h-0 !py-2">Filtrer</button>
      </form>
      {error && <p role="alert" className="mt-6 text-red-700">Lecture impossible : vérifiez vos droits.</p>}
      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-trait bg-white p-8 text-ardoise">Aucune demande pour ce filtre.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-trait bg-white">
          <table className="w-full min-w-[60rem] text-left text-sm">
            <thead className="border-b border-trait text-ardoise">
              <tr>{["Référence", "Entreprise", "Contact", "Date", "Services demandés", "Budget annoncé", "Montant estimé", "Source", "Statut"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-trait">
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-brume/60">
                  <td className="px-4 py-3 font-semibold"><Link href={`/admin/devis/${r.id}`} className="text-bleu hover:underline">{r.reference}</Link></td>
                  <td className="px-4 py-3">{r.prospects?.entreprises?.nom ?? "-"}</td>
                  <td className="px-4 py-3">{r.prospects?.nom_contact}<br /><span className="text-ardoise">{r.prospects?.email ?? r.prospects?.telephone}</span></td>
                  <td className="whitespace-nowrap px-4 py-3">{date(r.created_at)}</td>
                  <td className="px-4 py-3">{(r.reponses?.besoins ?? []).map((b) => b.nom).join(", ") || "Autre besoin"}</td>
                  <td className="px-4 py-3">{r.budget_annonce ?? "-"}</td>
                  <td className="whitespace-nowrap px-4 py-3">{r.montant_installation != null ? fcfa(r.montant_installation) : "Sur devis"}{r.montant_mensuel ? <><br />{fcfa(r.montant_mensuel)} /mois</> : null}</td>
                  <td className="px-4 py-3">{r.source ?? "-"}</td>
                  <td className="px-4 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${couleurStatut[r.statut]}`}>{libellesStatut[r.statut]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
