import Link from "next/link";
import { Badge, card, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Outils" };

export default async function AdminTools() {
  const { supabase } = await requireRole(["admin", "editeur"]);
  const { data } = await supabase.from("outils").select("id, nom, categorie, publie, logo_url").order("ordre");
  return (
    <>
      <PageTitle title="Outils" text="Les technologies présentées sur la page Nos outils et sur l'accueil." action={{ href: "/admin/outils/nouveau", label: "Nouvel outil" }} />
      <ul className={`${card} mt-8 divide-y divide-trait`}>
        {(data ?? []).map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <Link href={`/admin/outils/${t.id}`} className="font-medium hover:text-bleu">{t.nom}</Link>
            <span className="flex items-center gap-3 text-sm text-ardoise">{t.categorie}<Badge on={!!t.logo_url} yes="Logo" no="Sans logo" /><Badge on={t.publie} yes="Publié" no="Masqué" /></span>
          </li>
        ))}
      </ul>
    </>
  );
}
