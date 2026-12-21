/**
 * Visuels du site. Une clé vaut null tant que l'image n'est pas déposée
 * dans public/images : le composant Visuel affiche alors un dégradé chaud
 * avec une icône, jamais une image trompeuse.
 */
export const visuels = {
  hero: null,
  "type-site-vitrine": null,
  "type-ecommerce": null,
  "type-application": null,
  "type-automatisation": null,
  "type-marketing": null,
  "type-identite": null,
  "a-propos": null,
  contact: null,
} satisfies Record<string, string | null>;

export type CleVisuel = keyof typeof visuels;
