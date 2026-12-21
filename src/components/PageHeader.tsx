import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

/** Bandeau des pages internes : fond nuit, fil d'Ariane, titre posé sur l'horizon. */
export function PageHeader({
  title,
  intro,
  crumbs,
  children,
}: {
  title: string;
  intro?: string;
  crumbs: { name: string; path: string }[];
  children?: React.ReactNode;
}) {
  const all = [{ name: "Accueil", path: "/" }, ...crumbs];
  return (
    <section className="on-dark relative overflow-hidden bg-nuit text-white">
      <div className="shell pb-14 pt-32 sm:pb-20 sm:pt-40">
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-sable">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-white/25">/</span>}
                {i < all.length - 1 ? <Link href={c.path} className="hover:text-white">{c.name}</Link> : <span aria-current="page" className="text-white/80">{c.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-8 max-w-[20ch] text-[clamp(2.3rem,5.2vw,4.25rem)] leading-[1.03] tracking-[-0.04em]">{title}</h1>
        <div className="relative mt-10 h-px" aria-hidden="true">
          <span className="absolute inset-y-0 -left-[50vw] right-[-50vw] bg-white/20" />
          <span className="absolute -top-[4px] right-[12%] h-[9px] w-[9px] rounded-full bg-signal" />
        </div>
        {intro && <p className="lede mt-10 max-w-2xl text-sable">{intro}</p>}
        {children}
      </div>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </section>
  );
}
