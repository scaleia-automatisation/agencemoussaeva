/**
 * Types du contenu public. Ils reflètent les futures tables Supabase (Bloc 2)
 * afin que la bascule fichier → base de données ne touche pas aux composants.
 */
export type PoleId = "marketing-acquisition" | "web-applications" | "ia-performance";

export type Recurrence = "once" | "setup" | "monthly";
export type Pricing =
  | { mode: "quote" } // tarif sur devis
  | { mode: "from"; amount: number; currency: "XOF"; recurrence?: Recurrence; unit?: string | null } // à partir de
  | { mode: "fixed"; amount: number; currency: "XOF"; recurrence?: Recurrence; unit?: string | null }; // prix fixe

export interface Prestation {
  id: string;
  name: string;
  summary: string;
  pricing: Pricing;
  /** Tarifs complémentaires (ex. abonnement mensuel en plus de l'installation). */
  extraPricing?: Pricing[];
  documents?: { label: string; url: string }[];
  active: boolean;
}

export interface Pole {
  id: PoleId;
  index: "01" | "02" | "03";
  name: string;
  promise: string;
  benefits: string[];
}

export interface ServicePage {
  slug: string;
  pole: PoleId;
  /** Titre de menu court */
  navLabel: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  problem: string;
  benefits: string[];
  deliverables: string[];
  audience: string[];
  process: { title: string; text: string }[];
  prestations: Prestation[];
  faq: { q: string; a: string }[];
  image?: string | null;
  active: boolean;
}

export type ProjectCategory =
  | "automatisation"
  | "ia"
  | "sites-web"
  | "e-commerce"
  | "applications-mobiles"
  | "saas"
  | "marketing-digital"
  | "identite-visuelle";

export interface Project {
  slug: string;
  name: string;
  image: string | null;
  sector: string;
  categories: ProjectCategory[];
  summary: string;
  context?: string | null;
  objective?: string | null;
  problem: string;
  solution: string;
  technologies: string[];
  /** Uniquement des résultats vérifiés. Laisser vide sinon. */
  verifiedResults: string[];
  url: string | null;
  published: boolean;
}

export type ToolCategory =
  | "Intelligence artificielle"
  | "Automatisation"
  | "Création web"
  | "Développement"
  | "Marketing"
  | "Analyse et performance"
  | "CRM et communication";

export interface Tool {
  slug: string;
  name: string;
  logo: string | null;
  category: ToolCategory;
  description: string;
  usage: string;
  published: boolean;
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  /** Doit être vrai : témoignage réel, accord écrit du client obtenu. */
  consentObtained: boolean;
  published: boolean;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string | null;
  readingMinutes: number;
  status: "draft" | "scheduled" | "published";
  body: string;
}
