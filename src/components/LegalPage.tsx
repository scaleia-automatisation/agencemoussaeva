import { PageHeader } from "./PageHeader";

/** Valeur légale : affichée si renseignée, sinon signalée visiblement « À renseigner ». */
export function Fill({ value, label }: { value: string | null; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="rounded bg-signal/15 px-1.5 py-0.5 text-encre">[À renseigner : {label}]</mark>;
}

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ name: title, path }]} />
      <section className="bg-white py-16 sm:py-24">
        <div className="shell">
          <div className="mb-10 rounded-2xl border border-dashed border-encre/25 p-5 text-sm text-ardoise">
            Modèle à compléter avec les informations réelles d'ACP et à faire vérifier par un conseil juridique avant publication. Dernière mise à jour : {updated}.
          </div>
          <div className="legal max-w-[46rem] space-y-10 text-[1.02rem] leading-relaxed [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:text-ardoise [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ardoise">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
