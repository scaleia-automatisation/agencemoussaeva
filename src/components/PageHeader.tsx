import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

/** Bandeau des pages internes : fond clair lumineux, fil d'Ariane, grand titre grotesque. */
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
    <section className="relative isolate overflow-hidden border-b-[1.5px] border-nuit">
      <div className="bloom left-[-8%] top-[-30%] h-[28rem] w-[28rem] bg-ciel" />
      <div className="bloom right-[-6%] top-[0%] h-[24rem] w-[24rem] bg-lagon" />
      <div className="shell pb-14 pt-32 sm:pb-20 sm:pt-40">
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-ardoise">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-encre/30">/</span>}
                {i < all.length - 1 ? <Link href={c.path} className="hover:text-encre">{c.name}</Link> : <span aria-current="page" className="font-semibold text-encre">{c.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-8 max-w-[20ch] text-[clamp(2.4rem,5.4vw,4.5rem)] font-extrabold leading-[1.0] tracking-[-0.045em]">{title}</h1>
        {intro && <p className="lede mt-8 max-w-2xl text-ardoise">{intro}</p>}
        {children}
      </div>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </section>
  );
}
