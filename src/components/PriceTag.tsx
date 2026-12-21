import type { Pricing } from "@/lib/content/types";

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Affiche un tarif uniquement s'il a été défini dans l'administration. */
export function priceLabel(p: Pricing): string {
  if (p.mode === "quote") return "Sur devis";
  if (p.mode === "from") return `À partir de ${fcfa.format(p.amount)} FCFA`;
  return `${fcfa.format(p.amount)} FCFA`;
}
