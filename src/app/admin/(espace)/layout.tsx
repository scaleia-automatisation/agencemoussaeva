import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { deconnexion } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { getStaff } from "@/lib/admin/auth";
import { adminSections } from "@/lib/admin/nav";

export const metadata: Metadata = { title: { default: "Administration", template: "%s | Administration ACP" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const roleLabel = { admin: "Administrateur", commercial: "Commercial", editeur: "Éditeur" } as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getStaff();
  if (!profile) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-brume p-6">
        <div className="max-w-md rounded-3xl bg-white p-8">
          <h1 className="text-2xl">Accès non autorisé</h1>
          <p className="mt-3 text-ardoise">Votre compte n'est pas (ou plus) membre actif de l'équipe ACP. Contactez un administrateur.</p>
          <form action={deconnexion} className="mt-6"><button className="btn btn-primary !min-h-0 !py-2.5">Se déconnecter</button></form>
        </div>
      </main>
    );
  }
  const sections = adminSections.filter((s) => s.roles.includes(profile.role));
  return (
    <div className="min-h-svh bg-brume lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="on-dark bg-nuit text-white lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 lg:block">
          <Link href="/admin" aria-label="Tableau de bord"><Logo /></Link>
          <p className="text-sm text-sable lg:mt-2">Administration</p>
        </div>
        <AdminNav sections={sections.map(({ slug, label, bloc }) => ({ slug, label, bloc }))} />
        <div className="border-t border-trait-nuit px-6 py-5 text-sm">
          <p className="truncate font-medium">{profile.nom ?? profile.email}</p>
          <p className="text-sable">{roleLabel[profile.role]}</p>
          <div className="mt-3 flex gap-4">
            <Link href="/admin/compte" className="link text-sable hover:text-white">Mon compte</Link>
            <form action={deconnexion}><button className="link text-sable hover:text-white">Se déconnecter</button></form>
          </div>
          <Link href="/" className="link mt-3 inline-block text-sable hover:text-white">Voir le site</Link>
        </div>
      </aside>
      <main id="contenu" className="min-w-0 px-5 py-8 sm:px-10 sm:py-10">{children}</main>
    </div>
  );
}
