import { unstable_cache } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { lireOptions, type PrestationMoteur, type TarifMoteur } from "@/lib/devis/engine";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

/** Catalogue du configurateur : prestations actives et leurs tarifs, groupées par service. */
export interface GroupeDevis { slug: string; titre: string; pole: string; prestations: (PrestationMoteur & { resume: string })[] }

async function charger(): Promise<GroupeDevis[]> {
  if (!supabaseConfigured) return [];
  const { data, error } = await createPublicClient()
    .from("services")
    .select("slug, nav_label, pole, ordre, prestations(id, code, nom, resume, ordre, tarifs(id, libelle, mode, montant, type_frais, unite, options, remise_max_pct, created_at))")
    .order("ordre");
  if (error || !data) return [];
  return data.map((s) => ({
    slug: s.slug,
    titre: s.nav_label,
    pole: s.pole,
    prestations: [...(s.prestations ?? [])].sort((a, b) => a.ordre - b.ordre).map((p) => ({
      id: p.id,
      code: p.code,
      nom: p.nom,
      resume: p.resume,
      tarifs: [...(p.tarifs ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((t): TarifMoteur => ({
        id: t.id, libelle: t.libelle, mode: t.mode, montant: t.montant == null ? null : Number(t.montant), type_frais: t.type_frais,
        unite: t.unite, options: lireOptions(t.options), remise_max_pct: Number(t.remise_max_pct ?? 0),
      })),
    })),
  }));
}

export const getCatalogueDevis = unstable_cache(async () => { try { return await charger(); } catch { return []; } }, ["catalogue-devis"], { revalidate: 300, tags: [CATALOG_TAG] });

export const aplatir = (g: GroupeDevis[]): PrestationMoteur[] => g.flatMap((x) => x.prestations);
