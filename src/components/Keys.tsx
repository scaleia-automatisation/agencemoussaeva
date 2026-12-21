import type { CSSProperties, ReactNode } from "react";

/**
 * Touches de clavier en projection isométrique, dessinées en CSS pur (aucune image).
 * Chaque touche porte un levier de croissance : on « appuie » sur ce qui fait avancer l'entreprise.
 * L'épaisseur est obtenue par des ombres empilées dans le plan incliné, qui se projettent vers le bas.
 */

export type KeyTone = "bleu" | "signal" | "blanc" | "nuit" | "lilas";

const tones: Record<KeyTone, { top: string; side: string; text: string }> = {
  bleu: { top: "linear-gradient(135deg,#ff8f63,#e04a26 70%)", side: "#962c12", text: "#fff" },
  signal: { top: "linear-gradient(135deg,#ffb3c8,#ff7398 70%)", side: "#b8365c", text: "#080b12" },
  blanc: { top: "linear-gradient(135deg,#ffffff,#f6ebe4 75%)", side: "#cbb2a5", text: "#080b12" },
  nuit: { top: "linear-gradient(135deg,#2a3446,#18202d 70%)", side: "#020306", text: "#fff" },
  lilas: { top: "linear-gradient(135deg,#fff1cf,#ffcf70 75%)", side: "#c18a22", text: "#080b12" },
};

function depth(color: string, px: number) {
  const layers = Array.from({ length: px }, (_, i) => `${-(i + 1)}px ${i + 1}px 0 ${color}`);
  layers.push(`${-px - 1}px ${px + 1}px 0 #080b12`);
  layers.push(`${-px - 12}px ${px + 12}px 26px rgba(8,11,18,0.22)`);
  return layers.join(",");
}

export type KeySpec = { x: number; y: number; w?: number; h?: number; tone: KeyTone; label?: ReactNode; size?: "sm" | "md" | "lg" | "xl" };

/** Un plateau de touches. `unit` est la taille d'une case avant projection, en pixels. */
export function KeyCluster({ keys, cols, rows, unit = 84, gap = 10, thickness = 12, className = "" }: {
  keys: KeySpec[]; cols: number; rows: number; unit?: number; gap?: number; thickness?: number; className?: string;
}) {
  // Encombrement à l'écran de la grille une fois tournée de 45° puis inclinée.
  const diag = ((cols + rows) * unit) / Math.SQRT2;
  const height = diag * Math.cos((55 * Math.PI) / 180) + thickness + 40;
  return (
    <div aria-hidden="true" className={`relative select-none ${className}`} style={{ width: diag, height }}>
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: cols * unit,
          height: rows * unit,
          transform: "translate(-50%,-58%) rotateX(55deg) rotateZ(-45deg)",
          transformStyle: "preserve-3d",
        }}
      >
        {keys.map((k, i) => {
          const t = tones[k.tone];
          const w = (k.w ?? 1) * unit - gap;
          const h = (k.h ?? 1) * unit - gap;
          const style: CSSProperties = {
            left: k.x * unit + gap / 2,
            top: k.y * unit + gap / 2,
            width: w,
            height: h,
            background: t.top,
            color: t.text,
            boxShadow: `inset 0 0 0 1.5px rgba(8,11,18,0.85), inset 2px -2px 0 3px rgba(255,255,255,0.18), ${depth(t.side, thickness)}`,
          };
          const fs = k.size === "xl" ? "2.8rem" : k.size === "lg" ? "1.9rem" : k.size === "sm" ? "0.95rem" : "1.15rem";
          return (
            <div key={i} className="absolute flex items-center justify-center rounded-[16px] font-[family-name:var(--font-display)] font-extrabold tracking-[-0.02em]" style={style}>
              <span style={{ fontSize: fs }}>{k.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Flèche de croissance, posée sur la grande touche centrale. */
export function GrowthGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M8 38 C 18 36, 24 28, 38 12" stroke="currentColor" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <path d="M26 11 H39 V24" stroke="currentColor" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const heroKeys: KeySpec[] = [
  { x: 0, y: 0, w: 2, tone: "blanc", label: "Site web" },
  { x: 2, y: 0, tone: "signal", label: "IA", size: "lg" },
  { x: 3, y: 0, h: 2, tone: "nuit", label: "CRM" },
  { x: 0, y: 1, tone: "lilas", label: "SEO" },
  { x: 1, y: 1, w: 2, tone: "bleu", label: "WhatsApp" },
  { x: 0, y: 2, h: 2, tone: "blanc", label: "Ads" },
  { x: 1, y: 2, w: 2, h: 2, tone: "bleu", label: <GrowthGlyph className="h-20 w-20" /> },
  { x: 3, y: 2, tone: "signal", label: "Leads" },
  { x: 3, y: 3, tone: "lilas", label: "Ventes", size: "sm" },
];
