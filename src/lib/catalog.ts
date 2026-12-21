import { unstable_cache } from "next/cache";
import { tools as fallbackTools } from "@/lib/content/collections";
import { services as fallbackServices } from "@/lib/content/services";
import type { Pricing, Project, ProjectCategory, Recurrence, ServicePage, Testimonial, Tool, ToolCategory } from "@/lib/content/types";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

/**
 * Catalogue public lu en base (Bloc 3). La RLS ne renvoie que le contenu actif / publié.
 * Si la base est injoignable, le site reste en ligne avec le contenu initial du dépôt.
 */
export const CATALOG_TAG = "catalogue";

type TarifRow = { mode: "devis" | "a_partir_de" | "fixe"; montant: number | null; type_frais: "unique" | "installation" | "mensuel"; unite: string | null; actif: boolean; created_at: string };

const recurrence: Record<TarifRow["type_frais"], Recurrence> = { unique: "once", installation: "setup", mensuel: "monthly" };
export function toPricing(t: TarifRow | undefined): Pricing {
  if (!t || t.mode === "devis" || t.montant == null) return { mode: "quote" };
  return { mode: t.mode === "fixe" ? "fixed" : "from", amount: Number(t.montant), currency: "XOF", recurrence: recurrence[t.type_frais], unit: t.unite };
}

async function loadServices(): Promise<ServicePage[]> {
  if (!supabaseConfigured) return fallbackServices.filter((s) => s.active);
  const { data, error } = await createPublicClient()
    .from("services")
    .select("slug, pole, nav_label, titre, seo_titre, seo_description, intro, probleme, benefices, livrables, public_cible, etapes, faq, image_url, ordre, prestations(code, nom, resume, documents, ordre, actif, tarifs(mode, montant, type_frais, unite, actif, created_at))")
    .order("ordre");
  if (error || !data) return fallbackServices.filter((s) => s.active);
  return data.map((s) => ({
    slug: s.slug, pole: s.pole, navLabel: s.nav_label, title: s.titre, seoTitle: s.seo_titre, seoDescription: s.seo_description,
    intro: s.intro, problem: s.probleme, benefits: s.benefices, deliverables: s.livrables, audience: s.public_cible,
    process: s.etapes ?? [], faq: s.faq ?? [], image: s.image_url, active: true,
    prestations: [...(s.prestations ?? [])].sort((a, b) => a.ordre - b.ordre).map((p) => {
      const tarifs = [...((p.tarifs ?? []) as TarifRow[])].sort((a, b) => a.created_at.localeCompare(b.created_at));
      const [main, ...extra] = tarifs;
      return { id: p.code, name: p.nom, summary: p.resume, pricing: toPricing(main), extraPricing: extra.map(toPricing).filter((x) => x.mode !== "quote"), documents: p.documents ?? [], active: true };
    }),
  }));
}

async function loadProjects(): Promise<Project[]> {
  if (!supabaseConfigured) return [];
  const { data } = await createPublicClient().from("projets").select("slug, nom, image_url, secteur, categories, resume, contexte, objectif, probleme, solution, technologies, resultats_verifies, url").order("ordre");
  return (data ?? []).map((p) => ({
    slug: p.slug, name: p.nom, image: p.image_url, sector: p.secteur ?? "", categories: p.categories as ProjectCategory[], summary: p.resume ?? "",
    context: p.contexte, objective: p.objectif, problem: p.probleme ?? "", solution: p.solution ?? "", technologies: p.technologies, verifiedResults: p.resultats_verifies, url: p.url, published: true,
  }));
}

async function loadTools(): Promise<Tool[]> {
  if (!supabaseConfigured) return fallbackTools.filter((t) => t.published);
  const { data, error } = await createPublicClient().from("outils").select("slug, nom, logo_url, categorie, description, usage").order("ordre");
  if (error || !data) return fallbackTools.filter((t) => t.published);
  return data.map((t) => ({ slug: t.slug, name: t.nom, logo: t.logo_url, category: t.categorie as ToolCategory, description: t.description, usage: t.usage, published: true }));
}

async function loadTestimonials(): Promise<Testimonial[]> {
  if (!supabaseConfigured) return [];
  const { data } = await createPublicClient().from("temoignages").select("id, auteur, fonction, entreprise, citation").order("created_at", { ascending: false });
  return (data ?? []).map((t) => ({ id: t.id, author: t.auteur, role: t.fonction ?? "", company: t.entreprise ?? "", quote: t.citation, consentObtained: true, published: true }));
}

const opts = { revalidate: 300, tags: [CATALOG_TAG] };
const safe = <T,>(fn: () => Promise<T>, fallback: T) => async () => { try { return await fn(); } catch { return fallback; } };

export const getServices = unstable_cache(safe(loadServices, fallbackServices.filter((s) => s.active)), ["services"], opts);
export const getProjects = unstable_cache(safe(loadProjects, []), ["projets"], opts);
export const getTools = unstable_cache(safe(loadTools, fallbackTools.filter((t) => t.published)), ["outils"], opts);
export const getTestimonials = unstable_cache(safe(loadTestimonials, []), ["temoignages"], opts);

export async function getService(slug: string) {
  return (await getServices()).find((s) => s.slug === slug);
}
export async function getServicesByPole() {
  const all = await getServices();
  return (pole: ServicePage["pole"]) => all.filter((s) => s.pole === pole);
}
