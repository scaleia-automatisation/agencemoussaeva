import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { publishedArticles } from "@/lib/content/collections";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Blog et conseils : marketing digital, web et IA",
  description: "Conseils pratiques pour les dirigeants au Sénégal et en Afrique de l'Ouest : acquisition de clients, sites web, automatisation et intelligence artificielle.",
  path: routes.blog,
});

export default function BlogPage() {
  return (
    <>
      <PageHeader title="Blog et conseils" intro="Des conseils concrets pour attirer des clients, digitaliser votre activité et gagner du temps." crumbs={[{ name: "Blog", path: routes.blog }]} />
      <section className="bg-brume py-20 sm:py-28">
        <div className="shell">
          {publishedArticles.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-encre/20 p-8 sm:p-12">
              <p className="text-xl font-semibold tracking-tight">Les premiers articles sont en préparation.</p>
              <p className="measure mt-3 text-ardoise">Chaque article est relu et vérifié avant publication. En attendant, l'audit gratuit vous donne des recommandations adaptées à votre entreprise.</p>
              <Link href={routes.audit} className="link mt-6 inline-block font-semibold text-bleu">Réaliser mon audit gratuit</Link>
            </div>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publishedArticles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group block h-full rounded-[1.75rem] border border-trait bg-white p-7">
                    <p className="text-sm text-ardoise">{a.category}</p>
                    <h2 className="mt-2 text-xl font-semibold leading-snug group-hover:text-bleu">{a.title}</h2>
                    <p className="mt-3 text-ardoise">{a.excerpt}</p>
                    <p className="mt-5 text-sm text-ardoise">{a.readingMinutes} min de lecture</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
