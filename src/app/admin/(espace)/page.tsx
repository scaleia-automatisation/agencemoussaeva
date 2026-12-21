import Link from "next/link";
import { getStaff } from "@/lib/admin/auth";

const periodes = [
  { id: "jour", label: "Aujourd'hui", days: 0 },
  { id: "7j", label: "7 jours", days: 7 },
  { id: "30j", label: "30 jours", days: 30 },
  { id: "90j", label: "90 jours", days: 90 },
  { id: "annee", label: "Année", days: 365 },
] as const;

function debutPeriode(id: string, du?: string): Date {
  if (id === "perso" && du) return new Date(du);
  const p = periodes.find((x) => x.id === id) ?? periodes[2];
  const d = new Date();
  if (p.days === 0) { d.setHours(0, 0, 0, 0); return d; }
  d.setDate(d.getDate() - p.days);
  return d;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ periode?: string; du?: string; au?: string; refus?: string }> }) {
  const sp = await searchParams;
  const periode = sp.periode ?? "30j";
  const debut = debutPeriode(periode, sp.du).toISOString();
  const fin = periode === "perso" && sp.au ? new Date(`${sp.au}T23:59:59`).toISOString() : new Date().toISOString();
  const { supabase, profile } = await getStaff();

  const count = async (table: string, filtre?: (q: any) => any) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true }).gte("created_at", debut).lte("created_at", fin);
    if (filtre) q = filtre(q);
    const { count: n, error } = await q;
    return error ? null : (n ?? 0);
  };
  const sessionsTotal = await supabase.from("sessions_analytiques").select("*", { count: "exact", head: true });
  const mesureActive = (sessionsTotal.count ?? 0) > 0;
  const visiteurs = mesureActive ? (await supabase.from("sessions_analytiques").select("*", { count: "exact", head: true }).gte("debut", debut).lte("debut", fin)).count ?? 0 : null;

  const [prospects, qualifies, audits, devis, rdv, gagnes] = await Promise.all([
    count("prospects"),
    count("prospects", (q) => q.neq("statut", "nouveau").neq("statut", "perdu")),
    count("audits"),
    count("demandes_devis"),
    count("rendez_vous"),
    count("prospects", (q) => q.eq("statut", "gagne")),
  ]);
  const ca = await supabase.from("prospects").select("valeur_estimee").eq("statut", "gagne").gte("updated_at", debut).lte("updated_at", fin);
  const caSigne = ca.data?.reduce((s, r) => s + Number(r.valeur_estimee ?? 0), 0) ?? 0;
  const fcfa = new Intl.NumberFormat("fr-FR");

  const cartes = [
    { label: "Visiteurs", valeur: visiteurs, note: mesureActive ? undefined : "Mesure activée au Bloc 8" },
    { label: "Nouveaux prospects", valeur: prospects },
    { label: "Leads qualifiés", valeur: qualifies },
    { label: "Audits réalisés", valeur: audits },
    { label: "Devis demandés", valeur: devis },
    { label: "Rendez-vous", valeur: rdv },
    { label: "Clients gagnés", valeur: gagnes },
    { label: "Chiffre d'affaires signé", valeur: caSigne ? `${fcfa.format(caSigne)} FCFA` : null, note: caSigne ? undefined : "Renseigné dans le CRM" },
    { label: "Taux de conversion global", valeur: visiteurs && prospects !== null ? `${((prospects / visiteurs) * 100).toFixed(1)} %` : null, note: "Prospects ÷ visiteurs" },
  ];

  // Un éditeur n'a pas accès aux données commerciales : on n'affiche pas de faux zéros.
  const venteVisible = profile?.role === "admin" || profile?.role === "commercial";
  const cartesVisibles = venteVisible ? cartes : cartes.filter((c) => c.label === "Visiteurs");

  return (
    <>
      {sp.refus && <p role="alert" className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Cette rubrique n'est pas accessible avec votre rôle.</p>}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl">Tableau de bord</h1>
          <p className="mt-1 text-ardoise">Bonjour {profile?.nom ?? ""}. Voici l'activité de la période.</p>
        </div>
        <form className="flex flex-wrap items-end gap-2" role="search" aria-label="Choisir la période">
          {periodes.map((p) => (
            <Link key={p.id} href={`/admin?periode=${p.id}`} aria-current={periode === p.id ? "true" : undefined}
              className={`rounded-full px-4 py-2 text-sm ${periode === p.id ? "bg-encre text-white" : "border border-trait bg-white"}`}>{p.label}</Link>
          ))}
          <input type="hidden" name="periode" value="perso" />
          <label className="text-xs text-ardoise">Du<input type="date" name="du" defaultValue={sp.du} className="ml-1 rounded-lg border border-trait bg-white px-2 py-1.5 text-sm" /></label>
          <label className="text-xs text-ardoise">Au<input type="date" name="au" defaultValue={sp.au} className="ml-1 rounded-lg border border-trait bg-white px-2 py-1.5 text-sm" /></label>
          <button className="rounded-full border border-trait bg-white px-4 py-2 text-sm">Appliquer</button>
        </form>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cartesVisibles.map((c) => (
          <li key={c.label} className="rounded-2xl border border-trait bg-white p-6">
            <p className="text-sm text-ardoise">{c.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{c.valeur ?? "—"}</p>
            {c.note && <p className="mt-1 text-xs text-ardoise">{c.note}</p>}
          </li>
        ))}
      </ul>

      <section className="mt-8 rounded-2xl border border-trait bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl">Analyser avec l'IA</h2>
            <p className="mt-1 max-w-xl text-sm text-ardoise">L'analyse IA des données de la période, avec recommandations priorisées, arrive au Bloc 9, une fois la mesure d'audience en place (Bloc 8).</p>
          </div>
          <button type="button" disabled className="btn btn-primary !min-h-0 !py-3 opacity-50">ANALYSER AVEC L'IA</button>
        </div>
      </section>
    </>
  );
}
