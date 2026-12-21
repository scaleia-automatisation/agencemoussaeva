import Link from "next/link";
import { Badge, PageTitle } from "@/components/admin/ui";
import { prestationPrice } from "@/components/PriceTag";
import { requireRole } from "@/lib/admin/auth";
import { toPricing } from "@/lib/catalog";
import { poles } from "@/lib/content/poles";

export const metadata = { title: "Services et tarifs" };

export default async function AdminServices() {
  const { supabase } = await requireRole(["admin", "editeur"]);
  const { data } = await supabase.from("services").select("id, titre, slug, pole, actif, ordre, prestations(id, nom, actif, tarifs(mode, montant, type_frais, unite, actif, created_at))").order("ordre");
  return (
    <>
      <PageTitle title="Services et tarifs" text="Les services, leurs prestations et leurs tarifs. Une prestation sans tarif défini s'affiche « Sur devis » : aucun prix n'est inventé." action={{ href: "/admin/services/nouveau", label: "Nouveau service" }} />
      {poles.map((pole) => (
        <section key={pole.id} className="mt-8" aria-labelledby={`p-${pole.id}`}>
          <h2 id={`p-${pole.id}`} className="text-lg">Pôle {pole.index}, {pole.name}</h2>
          <ul className="mt-3 space-y-3">
            {(data ?? []).filter((s) => s.pole === pole.id).map((s) => (
              <li key={s.id} className="rounded-2xl border border-trait bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link href={`/admin/services/${s.id}`} className="font-semibold hover:text-bleu">{s.titre}</Link>
                  <div className="flex items-center gap-3 text-sm"><Badge on={s.actif} yes="En ligne" no="Désactivé" /><span className="text-ardoise">/services/{s.slug}</span></div>
                </div>
                <ul className="mt-3 divide-y divide-trait text-sm">
                  {(s.prestations ?? []).map((p: any) => {
                    const t = [...(p.tarifs ?? [])].filter((x: any) => x.actif).sort((a: any, b: any) => a.created_at.localeCompare(b.created_at));
                    return (
                      <li key={p.id} className="flex justify-between gap-4 py-2">
                        <span className={p.actif ? "" : "text-ardoise line-through"}>{p.nom}</span>
                        <span className="text-ardoise">{prestationPrice({ pricing: toPricing(t[0]), extraPricing: t.slice(1).map(toPricing) })}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
