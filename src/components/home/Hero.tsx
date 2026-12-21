import Link from "next/link";
import { poles } from "@/lib/content/poles";
import { routes } from "@/lib/nav";

/**
 * Hero « L'Horizon ».
 * La signature se lit de part et d'autre d'un horizon — celui de l'Atlantique vu de Dakar.
 * Une seule animation à l'ouverture : la courbe de croissance se trace et le point
 * signal vient se poser au sommet. Rien d'autre ne bouge.
 */
export function Hero() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-nuit text-white" aria-labelledby="hero-titre">
      {/* Lumière d'aube très diffuse, sous l'horizon uniquement */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[80%] bg-[radial-gradient(45%_45%_at_72%_55%,rgba(37,99,235,0.13),transparent)]" />

      <div className="shell pb-10 pt-36 sm:pt-48 lg:pt-56">
        <h1 id="hero-titre" className="font-semibold">
          <span className="anim-rise block text-[clamp(2.55rem,5.4vw,4.75rem)] leading-[1.02] tracking-[-0.045em]" style={{ animationDelay: "0.05s" }}>
            Développez votre activité.
          </span>

          {/* L'horizon et la courbe de croissance */}
          <span aria-hidden="true" className="relative my-5 block h-px sm:my-7">
            <span className="absolute inset-y-0 -left-[50vw] right-[-50vw] bg-white/25" />
            <svg
              viewBox="0 0 600 400"
              preserveAspectRatio="xMaxYMax meet"
              className="absolute bottom-0 right-0 h-[clamp(8rem,22vw,15rem)] w-[58%] overflow-visible sm:w-[34%]"
            >
              <path
                d="M0 400 C 170 400, 300 360, 390 250 S 520 70, 560 44"
                fill="none"
                stroke="url(#courbe)"
                strokeWidth="1.6"
                strokeLinecap="round"
                className="anim-draw"
                style={{ ["--len" as string]: 720 }}
              />
              <path d="M560 52 V400" stroke="white" strokeOpacity="0.22" strokeDasharray="2 6" className="anim-rise" style={{ animationDelay: "2.2s" }} />
              <circle cx="560" cy="44" r="5" fill="#00B8D9" className="anim-rise" style={{ animationDelay: "2.3s" }} />
              <circle cx="560" cy="44" r="5" fill="none" stroke="#00B8D9" strokeWidth="1" className="anim-breathe" />
              <defs>
                <linearGradient id="courbe" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.45" stopColor="#fff" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#00B8D9" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute right-0 top-3 hidden text-xs tabular-nums text-sable sm:block">Dakar, 14°41′ N 17°26′ O</span>
          </span>

          <span className="anim-rise block text-[clamp(2.55rem,5.4vw,4.75rem)] leading-[1.02] tracking-[-0.045em] text-white/45" style={{ animationDelay: "0.25s" }}>
            Accélérez votre croissance.
          </span>
        </h1>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p className="lede anim-rise text-sable" style={{ animationDelay: "0.5s" }}>
            Nous aidons les entreprises à attirer plus de clients, gagner du temps et améliorer leurs performances grâce au marketing digital, aux solutions numériques et à l'intelligence artificielle.
          </p>
          <div className="anim-rise flex flex-col gap-4 lg:items-end" style={{ animationDelay: "0.65s" }}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={routes.services} className="btn btn-light" data-event="cta_click" data-cta="hero_solutions">
                Découvrir nos solutions
              </Link>
              <Link href={routes.booking} className="btn btn-ghost" data-event="cta_click" data-cta="hero_appel">
                Réserver un appel découverte
              </Link>
            </div>
            <Link href={routes.audit} className="link self-start text-sm text-white/70 hover:text-white lg:self-end" data-event="cta_click" data-cta="hero_audit">
              Réaliser mon audit gratuit
            </Link>
          </div>
        </div>
      </div>

      <nav aria-label="Nos trois pôles" className="border-t border-trait-nuit">
        <ul className="shell grid sm:grid-cols-3">
          {poles.map((p, i) => (
            <li key={p.id} className={i > 0 ? "border-t border-trait-nuit sm:border-l sm:border-t-0 sm:pl-6" : "sm:pr-6"}>
              <a href={`#pole-${p.id}`} className="group flex items-baseline gap-4 py-5">
                <span className="text-sm tabular-nums text-sable">{p.index}</span>
                <span className="font-medium text-white/85 transition-colors group-hover:text-white">{p.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
