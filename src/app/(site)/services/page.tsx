import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHeader } from "@/components/PageHeader";
import { PoleGlyph } from "@/components/PoleGlyph";
import { prestationPrice } from "@/components/PriceTag";
import { poles } from "@/lib/content/poles";
import { getServicesByPole } from "@/lib/catalog";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Nos services : marketing digital, web et IA",
  description: "Les trois pôles d'ACP : Marketing & Acquisition, Web & Applications, IA & Performance. Des solutions pour attirer des clients, digitaliser votre activité et gagner du temps.",
  path: routes.services,
});

export default async function ServicesPage() {
  const servicesByPole = await getServicesByPole();
  return (
    <>
      <PageHeader
        title="Nos services"
        intro="Trois pôles complémentaires pour attirer des clients, digitaliser votre activité et gagner en productivité. Choisissez un service, ou laissez-nous vous orienter."
        crumbs={[{ name: "Services", path: routes.services }]}
      />
      {poles.map((p, i) => (
        <section key={p.id} id={`pole-${p.id}`} className={`${i % 2 ? "bg-white" : "bg-brume"} scroll-mt-20 py-20 sm:py-28`} aria-labelledby={`t-${p.id}`} style={{ ["--glyph-bg" as string]: i % 2 ? "#fff" : "#FFF5EF" }}>
          <div className="shell grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <p className="text-sm tabular-nums text-ardoise">Pôle {p.index}</p>
              <h2 id={`t-${p.id}`} className="mt-2 text-3xl font-semibold tracking-tight">{p.name}</h2>
              <p className="mt-4 text-ardoise">{p.promise}</p>
              <PoleGlyph pole={p.id} className="mt-8 h-20 w-32 text-encre" />
            </div>
            <div className="space-y-5">
              {servicesByPole(p.id).map((s) => (
                <article key={s.slug} className="rounded-[1.75rem] border border-trait bg-white p-7 sm:p-9">
                  <h3 className="text-xl font-semibold tracking-tight"><Link href={routes.service(s.slug)} className="hover:text-bleu">{s.title}</Link></h3>
                  <p className="mt-3 max-w-2xl text-ardoise">{s.intro}</p>
                  <ul className="mt-6 divide-y divide-trait border-y border-trait">
                    {s.prestations.filter((x) => x.active).map((x) => (
                      <li key={x.id} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <span><span className="font-medium">{x.name}</span><span className="text-ardoise"> : {x.summary}</span></span>
                        <span className="shrink-0 text-sm text-ardoise">{prestationPrice(x)}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={routes.service(s.slug)} className="link mt-6 inline-block font-semibold text-bleu">Découvrir ce service</Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}
      <CtaBand ctaId="services" />
    </>
  );
}
