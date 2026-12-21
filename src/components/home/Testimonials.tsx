"use client";

import { useState } from "react";
import type { Testimonial } from "@/lib/content/types";

/**
 * Témoignages, mis en page à la manière d'un entretien : une seule parole à la fois, en grand,
 * et la liste des clients à côté pour passer de l'un à l'autre. Volontairement différent
 * d'un carrousel de cartes. N'est rendu que s'il existe au moins un témoignage réel et consenti.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const t = items[Math.min(active, items.length - 1)];
  const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <section className="on-dark relative isolate overflow-hidden bg-nuit py-24 text-white sm:py-32" aria-labelledby="temoignages-titre">
      <div className="bloom right-[-10%] top-[-20%] h-[30rem] w-[30rem] bg-bleu/40" />
      <div className="shell">
        <h2 id="temoignages-titre" className="h-section max-w-[14ch]">Ce que disent nos clients</h2>
        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <figure key={t.id} className="anim-rise">
            <svg viewBox="0 0 64 48" className="h-10 w-14 text-signal" aria-hidden="true">
              <path d="M0 48V28C0 12 8 3 24 0l3 6C18 9 14 15 14 22h12v26H0Zm36 0V28c0-16 8-25 24-28l3 6c-9 3-13 9-13 16h12v26H36Z" fill="currentColor" />
            </svg>
            <blockquote className="mt-8 font-[family-name:var(--font-display)] text-[clamp(1.5rem,2.8vw,2.4rem)] font-semibold leading-[1.18] tracking-[-0.02em]">
              {t.quote}
            </blockquote>
            <figcaption className="mt-10 flex items-center gap-4">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-signal font-bold text-nuit">{initials(t.author)}</span>
              <span>
                <span className="block font-semibold">{t.author}</span>
                <span className="block text-sm text-sable">{t.role}, {t.company}</span>
              </span>
            </figcaption>
          </figure>

          {items.length > 1 && (
            <ul className="flex flex-col border-t border-trait-nuit lg:self-end" aria-label="Choisir un témoignage">
              {items.map((it, i) => (
                <li key={it.id} className="border-b border-trait-nuit">
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={`flex w-full items-center justify-between gap-4 py-4 text-left transition-colors ${i === active ? "text-white" : "text-sable hover:text-white"}`}
                  >
                    <span>
                      <span className="block font-semibold">{it.company}</span>
                      <span className="block text-sm">{it.author}</span>
                    </span>
                    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${i === active ? "bg-signal" : "bg-trait-nuit"}`} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
