/**
 * Moteur de calcul des devis ACP. Fonction pure, sans dépendance : testée seule
 * (scripts/test-devis-engine.ts) et utilisée côté serveur, jamais avec des montants venus du navigateur.
 *
 * Règles :
 * - Un tarif « sur devis » n'a pas de montant : la ligne est ajoutée à « à confirmer », jamais chiffrée.
 * - « À partir de » : le montant est un minimum, signalé dans les hypothèses.
 * - Les frais uniques et d'installation s'additionnent ; les frais mensuels sont totalisés à part.
 * - Une remise n'est appliquée que dans la limite autorisée par le tarif (remise_max_pct).
 */

export type ModeTarif = "devis" | "a_partir_de" | "fixe";
export type TypeFrais = "unique" | "installation" | "mensuel";

export interface OptionTarif { code: string; libelle: string; montant: number; type_frais: TypeFrais }

export interface TarifMoteur {
  id: string;
  libelle: string;
  mode: ModeTarif;
  montant: number | null;
  type_frais: TypeFrais;
  unite: string | null;
  options: OptionTarif[];
  remise_max_pct: number;
}

export interface PrestationMoteur { id: string; code: string; nom: string; tarifs: TarifMoteur[] }

export interface Selection {
  code: string;
  /** Quantité pour les tarifs à l'unité (pages, publications…). 1 par défaut. */
  quantite?: number;
  /** Codes des options retenues parmi celles du tarif. */
  options?: string[];
}

export interface LigneCalculee {
  prestation_id: string | null;
  libelle: string;
  quantite: number;
  prix_unitaire: number;
  type_frais: TypeFrais;
  remise_pct: number;
  /** Faux si la ligne est « sur devis » : son prix reste à établir. */
  chiffree: boolean;
  minimum: boolean;
}

export interface Estimation {
  lignes: LigneCalculee[];
  total_unique: number; // frais uniques + installation
  total_mensuel: number;
  hypotheses: string[];
  a_confirmer: string[];
  /** Vrai si toutes les lignes sont chiffrées à prix fixe : sinon une validation humaine est obligatoire. */
  complete: boolean;
}

export const montantLigne = (l: Pick<LigneCalculee, "quantite" | "prix_unitaire" | "remise_pct">) =>
  Math.round(l.quantite * l.prix_unitaire * (1 - l.remise_pct / 100));

export function totaux(lignes: LigneCalculee[]) {
  let unique = 0, mensuel = 0;
  for (const l of lignes) {
    if (!l.chiffree) continue;
    const m = montantLigne(l);
    if (l.type_frais === "mensuel") mensuel += m; else unique += m;
  }
  return { total_unique: unique, total_mensuel: mensuel };
}

const borne = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function estimer(catalogue: PrestationMoteur[], selections: Selection[], remises: Record<string, number> = {}): Estimation {
  const lignes: LigneCalculee[] = [];
  const hypotheses: string[] = [];
  const a_confirmer: string[] = [];
  const vus = new Set<string>();

  for (const sel of selections) {
    if (vus.has(sel.code)) continue; // une prestation n'est comptée qu'une fois
    vus.add(sel.code);
    const p = catalogue.find((x) => x.code === sel.code);
    if (!p) continue;
    if (p.tarifs.length === 0) {
      lignes.push({ prestation_id: p.id, libelle: p.nom, quantite: 1, prix_unitaire: 0, type_frais: "unique", remise_pct: 0, chiffree: false, minimum: false });
      a_confirmer.push(`${p.nom} : tarif établi sur devis après échange.`);
      continue;
    }
    for (const t of p.tarifs) {
      const libelle = p.tarifs.length > 1 || t.libelle !== "Tarif de base" ? `${p.nom} (${t.libelle})` : p.nom;
      const quantite = t.unite ? borne(Math.round(sel.quantite ?? 1), 1, 10000) : 1;
      if (t.mode === "devis" || t.montant === null) {
        lignes.push({ prestation_id: p.id, libelle, quantite, prix_unitaire: 0, type_frais: t.type_frais, remise_pct: 0, chiffree: false, minimum: false });
        a_confirmer.push(`${libelle} : tarif établi sur devis après échange.`);
        continue;
      }
      const remise = borne(remises[p.code] ?? 0, 0, t.remise_max_pct);
      lignes.push({ prestation_id: p.id, libelle, quantite, prix_unitaire: t.montant, type_frais: t.type_frais, remise_pct: remise, chiffree: true, minimum: t.mode === "a_partir_de" });
      if (t.mode === "a_partir_de") hypotheses.push(`${libelle} : montant minimum, ajusté selon le périmètre final.`);
      if (t.unite) hypotheses.push(`${libelle} : ${quantite} ${t.unite}${quantite > 1 ? "s" : ""} estimé${quantite > 1 ? "s" : ""}.`);
      for (const oc of sel.options ?? []) {
        const o = t.options.find((x) => x.code === oc);
        if (!o) continue;
        lignes.push({ prestation_id: p.id, libelle: `${p.nom} : ${o.libelle}`, quantite: 1, prix_unitaire: o.montant, type_frais: o.type_frais, remise_pct: 0, chiffree: true, minimum: false });
      }
    }
  }

  const t = totaux(lignes);
  if (lignes.some((l) => l.type_frais === "mensuel" && l.chiffree)) hypotheses.push("Les frais mensuels sont facturés en plus des frais de mise en place.");
  return { lignes, ...t, hypotheses, a_confirmer, complete: lignes.length > 0 && lignes.every((l) => l.chiffree && !l.minimum) };
}

/** Lecture tolérante du champ jsonb « options » d'un tarif. */
export function lireOptions(raw: unknown): OptionTarif[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((o, i) => {
    if (!o || typeof o !== "object") return [];
    const r = o as Record<string, unknown>;
    const montant = Number(r.montant);
    const type = r.type_frais === "mensuel" || r.type_frais === "installation" ? r.type_frais : "unique";
    if (typeof r.libelle !== "string" || !Number.isFinite(montant) || montant < 0) return [];
    return [{ code: typeof r.code === "string" ? r.code : `opt-${i}`, libelle: r.libelle, montant, type_frais: type as TypeFrais }];
  });
}

export const fcfa = (n: number) => `${Math.round(n).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} FCFA`;
