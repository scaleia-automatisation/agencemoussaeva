import { poles } from "./content/poles";
import type { ServicePage } from "./content/types";

export const routes = {
  home: "/",
  services: "/services",
  service: (slug: string) => `/services/${slug}`,
  projects: "/projets",
  tools: "/outils",
  blog: "/blog",
  audit: "/audit-gratuit",
  quote: "/devis",
  about: "/a-propos",
  contact: "/contact",
  booking: "/contact#rendez-vous",
  legal: "/mentions-legales",
  privacy: "/politique-de-confidentialite",
  cookies: "/politique-cookies",
  terms: "/conditions-generales",
} as const;

export type ServicesMenu = { pole: (typeof poles)[number]; links: { label: string; href: string }[] }[];

export function buildServicesMenu(services: ServicePage[]): ServicesMenu {
  return poles.map((pole) => ({
    pole,
    links: services.filter((s) => s.pole === pole.id).map((s) => ({ label: s.navLabel, href: routes.service(s.slug) })),
  }));
}

export const mainNav = [
  { label: "Projets", href: routes.projects },
  { label: "Outils", href: routes.tools },
  { label: "Blog", href: routes.blog },
  { label: "À propos", href: routes.about },
  { label: "Contact", href: routes.contact },
];

export const legalNav = [
  { label: "Mentions légales", href: routes.legal },
  { label: "Politique de confidentialité", href: routes.privacy },
  { label: "Politique des cookies", href: routes.cookies },
  { label: "Conditions générales", href: routes.terms },
];
