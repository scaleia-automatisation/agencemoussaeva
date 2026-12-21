import type { Metadata } from "next";
import { site } from "@/config/site";
import type { SiteSettings } from "./settings";

export function pageMetadata(opts: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const url = `${site.url}${opts.path === "/" ? "" : opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: { title: opts.title, description: opts.description, url, siteName: `${site.name} — ${site.legalName}`, locale: site.locale, type: "website" },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

/** Données structurées Organization + ProfessionalService, limitées aux champs renseignés. */
export function organizationJsonLd(settings: SiteSettings) {
  const c = settings.contact;
  const address =
    c.city || c.street || c.country
      ? {
          "@type": "PostalAddress",
          ...(c.street && { streetAddress: c.street }),
          ...(c.city && { addressLocality: c.city }),
          ...(c.country && { addressCountry: c.country }),
        }
      : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#organisation`,
    name: `${site.name} — ${site.legalName}`,
    alternateName: site.name,
    url: site.url,
    description: site.description,
    slogan: site.signature,
    areaServed: ["Sénégal", "Afrique de l'Ouest", "Afrique francophone"],
    knowsAbout: ["Marketing digital", "Génération de leads", "SEO", "Création de sites web", "Applications mobiles", "Automatisation", "Intelligence artificielle"],
    ...(c.email && { email: c.email }),
    ...(c.phone && { telephone: c.phone }),
    ...(address && { address }),
    ...(settings.social.length > 0 && { sameAs: settings.social.map((s) => s.href) }),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path === "/" ? "" : it.path}` })),
  };
}
