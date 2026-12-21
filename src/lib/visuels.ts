/**
 * Visuels du site. Une clé vaut null tant que l'image n'est pas déposée
 * dans public/images : le composant Visuel affiche alors un dégradé chaud
 * avec une icône, jamais une image trompeuse.
 */
export const visuels = {
  "type-site-vitrine": "/images/type-site-vitrine.webp",
  "type-ecommerce": "/images/type-ecommerce.webp",
  "type-application": "/images/type-application.webp",
  "type-automatisation": "/images/type-automatisation.webp",
  "type-marketing": "/images/type-marketing.webp",
  "type-identite": "/images/type-identite.webp",
  "a-propos": "/images/a-propos.webp",
  "contact": "/images/contact.webp",
} satisfies Record<string, string | null>;

export type CleVisuel = keyof typeof visuels;
