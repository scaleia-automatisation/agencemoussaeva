import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { publishedArticles } from "@/lib/content/collections";
import { activeServices } from "@/lib/content/services";
import { routes } from "@/lib/nav";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const statics = ["/", routes.services, routes.projects, routes.tools, routes.blog, routes.audit, routes.quote, routes.about, routes.contact, routes.legal, routes.privacy, routes.cookies, routes.terms];
  return [
    ...statics.map((p) => ({ url: `${site.url}${p === "/" ? "" : p}`, lastModified: now, priority: p === "/" ? 1 : 0.7 })),
    ...activeServices.map((s) => ({ url: `${site.url}${routes.service(s.slug)}`, lastModified: now, priority: 0.9 })),
    ...publishedArticles.map((a) => ({ url: `${site.url}/blog/${a.slug}`, lastModified: new Date(a.publishedAt!), priority: 0.6 })),
  ];
}
