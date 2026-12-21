import type { Pricing, Prestation } from "@/lib/content/types";

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Affiche un tarif uniquement s'il a été défini dans l'administration. */
export function priceLabel(p: Pricing): string {
  if (p.mode === "quote") return "Sur devis";
  const suffix = p.recurrence === "monthly" ? " / mois" : p.unit ? ` / ${p.unit}` : "";
  const prefix = p.recurrence === "setup" ? "Installation : " : "";
  const amount = `${fcfa.format(p.amount)} FCFA${suffix}`;
  return p.mode === "from" ? `${prefix}À partir de ${amount}` : `${prefix}${amount}`;
}

export function prestationPrice(x: Pick<Prestation, "pricing" | "extraPricing">): string {
  return [x.pricing, ...(x.extraPricing ?? [])].map(priceLabel).join(" + ");
}
