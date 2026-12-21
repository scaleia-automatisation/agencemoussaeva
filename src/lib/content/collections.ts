import type { Article, Project, Testimonial, Tool } from "./types";

/**
 * Collections administrables. Elles sont volontairement vides ou limitées
 * à des informations vérifiables : aucun client, résultat, témoignage ou
 * article n'est inventé. Le Bloc 2 les branche sur Supabase.
 */
export const projects: Project[] = [];

export const testimonials: Testimonial[] = [];

export const articles: Article[] = [];

/** Outils cités dans le cahier des charges ACP. Logos à téléverser via l'administration. */
export const tools: Tool[] = [
  { slug: "openai", name: "OpenAI", logo: null, category: "Intelligence artificielle", description: "Modèles de langage et d'analyse.", usage: "Assistants, rédaction assistée, analyse de documents.", published: true },
  { slug: "claude", name: "Claude", logo: null, category: "Intelligence artificielle", description: "Assistant IA d'Anthropic.", usage: "Analyse, rédaction et agents IA.", published: true },
  { slug: "make", name: "Make", logo: null, category: "Automatisation", description: "Plateforme d'automatisation visuelle.", usage: "Workflows entre vos outils métiers.", published: true },
  { slug: "n8n", name: "n8n", logo: null, category: "Automatisation", description: "Automatisation open source, hébergeable.", usage: "Workflows complexes et données sensibles.", published: true },
  { slug: "wordpress", name: "WordPress", logo: null, category: "Création web", description: "Système de gestion de contenu.", usage: "Sites vitrines administrables.", published: true },
  { slug: "supabase", name: "Supabase", logo: null, category: "Développement", description: "Base de données PostgreSQL, authentification et stockage.", usage: "Applications web et SaaS.", published: true },
  { slug: "stripe", name: "Stripe", logo: null, category: "Développement", description: "Paiement en ligne par carte.", usage: "Boutiques et abonnements.", published: true },
  { slug: "google-workspace", name: "Google Workspace", logo: null, category: "CRM et communication", description: "Messagerie, agenda et documents partagés.", usage: "Organisation, agenda et automatisations.", published: true },
];

export const publishedProjects = projects.filter((p) => p.published);
export const publishedTestimonials = testimonials.filter((t) => t.published && t.consentObtained);
export const publishedArticles = articles
  .filter((a) => a.status === "published" && a.publishedAt)
  .sort((a, b) => (b.publishedAt! > a.publishedAt! ? 1 : -1));
export const publishedTools = tools.filter((t) => t.published);
