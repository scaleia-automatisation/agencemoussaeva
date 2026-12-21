import { notFound } from "next/navigation";
import { requireRole } from "@/lib/admin/auth";
import { upcomingSections } from "@/lib/admin/nav";

export const dynamicParams = false;
export function generateStaticParams() {
  return upcomingSections.map((s) => ({ section: s.slug }));
}

export default async function UpcomingSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const s = upcomingSections.find((x) => x.slug === section);
  if (!s) notFound();
  await requireRole(s.roles);
  return (
    <>
      <h1 className="text-3xl">{s.label}</h1>
      <div className="mt-8 max-w-2xl rounded-2xl border border-dashed border-encre/25 bg-white p-6 sm:p-8">
        <p className="font-semibold">Cette rubrique est livrée au Bloc {s.bloc}.</p>
        <p className="mt-1 text-sm text-ardoise">Les tables et les règles d'accès sont déjà en place. Elle contiendra :</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">{s.contenu?.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
    </>
  );
}
