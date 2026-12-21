import type { PoleId } from "@/lib/content/types";

/** Pictogrammes au trait propres à chaque pôle, construits sur la même grammaire que l'horizon. */
export function PoleGlyph({ pole, className = "" }: { pole: PoleId; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <path d="M4 72 H116" {...common} strokeOpacity="0.3" />
      {pole === "marketing-acquisition" && (
        <>
          {/* Entonnoir d'acquisition : des points dispersés qui convergent */}
          {[14, 30, 46, 62].map((y, i) => <circle key={y} cx={10 + i * 6} cy={y - 6} r="1.8" fill="currentColor" stroke="none" opacity={0.35 + i * 0.12} />)}
          <path d="M30 12 C 60 12, 70 40, 96 40" {...common} strokeOpacity="0.5" />
          <path d="M30 64 C 60 64, 70 40, 96 40" {...common} strokeOpacity="0.5" />
          <circle cx="100" cy="40" r="4" fill="#00B8D9" stroke="none" />
        </>
      )}
      {pole === "web-applications" && (
        <>
          {/* Écran et mobile, posés sur l'horizon */}
          <rect x="18" y="14" width="64" height="46" rx="4" {...common} />
          <path d="M18 24 H82" {...common} strokeOpacity="0.4" />
          <path d="M28 36 H56 M28 44 H48" {...common} strokeOpacity="0.5" />
          <rect x="74" y="30" width="24" height="42" rx="4" {...common} fill="var(--glyph-bg, #fff)" />
          <circle cx="86" cy="64" r="2.2" fill="#00B8D9" stroke="none" />
        </>
      )}
      {pole === "ia-performance" && (
        <>
          {/* Réseau de nœuds : l'automatisation qui relie les tâches */}
          <path d="M16 56 L40 30 L64 48 L88 20 L104 34" {...common} strokeOpacity="0.55" />
          <path d="M40 30 L40 72 M64 48 L64 72" {...common} strokeOpacity="0.25" strokeDasharray="2 4" />
          {[[16, 56], [40, 30], [64, 48], [104, 34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" {...common} fill="var(--glyph-bg, #fff)" />)}
          <circle cx="88" cy="20" r="4" fill="#00B8D9" stroke="none" />
        </>
      )}
    </svg>
  );
}
