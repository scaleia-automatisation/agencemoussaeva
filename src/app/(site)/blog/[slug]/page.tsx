import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/config/site";
import { publishedArticles } from "@/lib/content/collections";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => publishedArticles.find((a) => a.slug === slug);

export const dynamicParams = false;
export function generateStaticParams() {
  // Next exige au moins une entrée en export statique ; « __vide » renvoie une 404.
  return publishedArticles.length ? publishedArticles.map((a) => ({ slug: a.slug })) : [{ slug: "__vide" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = find((await params).slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.excerpt, path: `${routes.blog}/${a.slug}` });
}

export default async function ArticlePage({ params }: Props) {
  const a = find((await params).slug);
  if (!a) notFound();
  return (
    <>
      <PageHeader title={a.title} intro={a.excerpt} crumbs={[{ name: "Blog", path: routes.blog }, { name: a.title, path: `${routes.blog}/${a.slug}` }]} />
      {/* Le rendu du corps Markdown/HTML assaini arrive avec l'éditeur du Bloc 10. */}
      <article className="bg-white py-20"><div className="shell measure whitespace-pre-line">{a.body}</div></article>
      <CtaBand ctaId="article" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.excerpt, datePublished: a.publishedAt, author: { "@id": `${site.url}/#organisation` }, publisher: { "@id": `${site.url}/#organisation` } }} />
    </>
  );
}
