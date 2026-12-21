import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { publishedArticles } from "@/lib/content/collections";
import { getServices } from "@/lib/catalog";
import { routes } from "@/lib/nav";


export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const activeServices = await getServices();
  const now = new Date();
  const statics = ["/", routes.services, routes.projects, routes.tools, routes.blog, routes.audit, routes.quote, routes.about, routes.contact, routes.legal, routes.privacy, routes.cookies, routes.terms];
  return [
    ...statics.map((p) => ({ url: `${site.url}${p === "/" ? "" : p}`, lastModified: now, priority: p === "/" ? 1 : 0.7 })),
    ...activeServices.map((s) => ({ url: `${site.url}${routes.service(s.slug)}`, lastModified: now, priority: 0.9 })),
    ...publishedArticles.map((a) => ({ url: `${site.url}/blog/${a.slug}`, lastModified: new Date(a.publishedAt!), priority: 0.6 })),
  ];
}
