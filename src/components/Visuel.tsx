import type { LucideIcon } from "lucide-react";
import { visuels, type CleVisuel } from "@/lib/visuels";

const fonds = {
  peche: "from-ciel via-lilas to-brume",
  rose: "from-lagon via-ciel to-brume",
  abricot: "from-lilas via-ciel to-lagon",
} as const;

/** Image du site, ou à défaut un aplat chaud avec une icône. */
export function Visuel({ cle, alt, icone: Icone, fond = "peche", className = "", priority = false }: {
  cle: CleVisuel; alt: string; icone: LucideIcon; fond?: keyof typeof fonds; className?: string; priority?: boolean;
}) {
  const src: string | null = visuels[cle];
  if (src) {
    return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div aria-hidden="true" className={`relative grid h-full w-full place-items-center overflow-hidden bg-gradient-to-br ${fonds[fond]} ${className}`}>
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-signal/25 blur-2xl" />
      <span className="relative grid h-16 w-16 place-items-center rounded-2xl border-[1.5px] border-nuit bg-white shadow-[4px_4px_0_var(--color-nuit)]">
        <Icone className="h-8 w-8 text-bleu" strokeWidth={1.75} />
      </span>
    </div>
  );
}
