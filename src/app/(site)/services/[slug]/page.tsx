import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { prestationPrice } from "@/components/PriceTag";
import { site } from "@/config/site";
import { poleById } from "@/lib/content/poles";
import { getService, getServices } from "@/lib/catalog";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Les services créés dans l'administration sont générés à la demande puis mis en cache.
export const dynamicParams = true;
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getService((await params).slug);
  if (!s) return {};
  return pageMetadata({ title: s.seoTitle, description: s.seoDescription, path: routes.service(s.slug) });
}

export default async function ServicePage({ params }: Props) {
  const s = await getService((await params).slug);
  if (!s) notFound();
  const pole = poleById(s.pole);
  const related = (await getServices()).filter((x) => x.slug !== s.slug).slice(0, 4);

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.seoDescription,
    serviceType: pole.name,
    provider: { "@id": `${site.url}/#organisation` },
    areaServed: ["Sénégal", "Afrique de l'Ouest"],
    url: `${site.url}${routes.service(s.slug)}`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: s.title,
      itemListElement: s.prestations.filter((p) => p.active).map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.name, description: p.summary } })),
    },
  };

  return (
    <>
      <PageHeader title={s.title} intro={s.intro} crumbs={[{ name: "Services", path: routes.services }, { name: s.navLabel, path: routes.service(s.slug) }]}>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={`${routes.quote}?service=${s.slug}`} className="btn btn-primary" data-event="cta_click" data-cta={`service_${s.slug}_devis`}>Demander un devis</Link>
          <Link href={routes.booking} className="btn btn-light" data-event="cta_click" data-cta={`service_${s.slug}_appel`}>Réserver un appel</Link>
        </div>
      </PageHeader>

      <section className="bg-white py-20 sm:py-28">
        <div className="shell grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <p className="text-sm text-ardoise">Pôle {pole.index}, {pole.name}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Le problème que nous résolvons</h2>
          </div>
          <p className="lede text-ardoise">{s.problem}</p>
        </div>
      </section>

      <section className="bg-brume py-20 sm:py-28">
        <div className="shell grid gap-6 lg:grid-cols-2">
          <div className="rounded-[1.75rem] bg-white p-8 sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight">Ce que vous y gagnez</h2>
            <ul className="mt-6 space-y-4">
              {s.benefits.map((b) => (
                <li key={b} className="flex gap-3"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />{b}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.75rem] bg-white p-8 sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight">Livrables et fonctionnalités</h2>
            <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {s.deliverables.map((d) => (
                <li key={d} className="border-t border-trait pt-3 text-[0.97rem]">{d}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.75rem] bg-white p-8 sm:p-10 lg:col-span-2">
            <h2 className="text-2xl font-semibold tracking-tight">Pour qui ?</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {s.audience.map((a) => <li key={a} className="text-ardoise">{a}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28" aria-labelledby="fonctionnement">
        <div className="shell">
          <h2 id="fonctionnement" className="h-section">Comment ça fonctionne ?</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title} className="border-t border-encre/20 pt-5">
                <p className="text-sm tabular-nums text-ardoise">Étape {i + 1}</p>
                <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-[0.97rem] text-ardoise">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-brume py-20 sm:py-28" aria-labelledby="tarifs">
        <div className="shell">
          <h2 id="tarifs" className="h-section">Prestations et tarifs</h2>
          <p className="lede measure mt-5 text-ardoise">Chaque projet est différent. Nous établissons une estimation à partir de vos besoins réels.</p>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {s.prestations.filter((p) => p.active).map((p) => (
              <li key={p.id} className="flex flex-col rounded-[1.75rem] border border-trait bg-white p-7">
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-2 text-[0.97rem] text-ardoise">{p.summary}</p>
                <p className="mt-6 text-xl font-semibold tracking-tight">{prestationPrice(p)}</p>
                {(p.documents?.length ?? 0) > 0 && (
                  <ul className="mt-3 space-y-1 text-sm">{p.documents!.map((d) => <li key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer" className="link">{d.label}</a></li>)}</ul>
                )}
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm font-semibold">
                  <Link href={`${routes.quote}?prestation=${p.id}`} className="link text-bleu">Demander un devis</Link>
                  <Link href={routes.booking} className="link">Réserver un appel</Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {s.faq.length > 0 && (
        <section className="bg-white py-20 sm:py-28" aria-labelledby="faq">
          <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="faq" className="text-3xl font-semibold tracking-tight">Questions fréquentes</h2>
            <div className="divide-y divide-trait border-y border-trait">
              {s.faq.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
                    {f.q}
                    <span aria-hidden="true" className="text-2xl font-light text-ardoise transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-ardoise">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-trait bg-white py-16">
        <div className="shell">
          <p className="text-sm text-ardoise">Services complémentaires</p>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {related.map((r) => <li key={r.slug}><Link href={routes.service(r.slug)} className="link font-semibold">{r.navLabel}</Link></li>)}
          </ul>
        </div>
      </section>

      <CtaBand ctaId={`service_${s.slug}`} />
      <JsonLd data={serviceLd} />
    </>
  );
}
