import Link from "next/link";
import { KeyCluster, heroKeys } from "@/components/Keys";
import { Scribble } from "@/components/Scribble";
import { routes } from "@/lib/nav";

/**
 * Hero « Les Touches » : fond clair lumineux, titre grotesque épais, et un plateau de touches
 * qui portent les leviers de croissance d'ACP. Le plateau flotte doucement ; rien d'autre ne bouge.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-titre">
      <div className="bloom left-[-10%] top-[-12%] h-[34rem] w-[34rem] bg-ciel" />
      <div className="bloom right-[-8%] top-[8%] h-[30rem] w-[30rem] bg-lagon" />
      <div className="bloom right-[22%] top-[40%] h-[20rem] w-[20rem] bg-lilas/60" />

      <div className="shell grid grid-cols-1 items-center gap-10 pb-16 pt-32 sm:pt-40 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pb-24 lg:pt-44">
        <div>
          <h1 id="hero-titre" className="h-display anim-rise">
            Développez votre activité. Accélérez votre <Scribble>croissance</Scribble>.
          </h1>
          <p className="lede anim-rise mt-7 max-w-[36rem] text-ardoise" style={{ animationDelay: "0.15s" }}>
            Nous aidons les entreprises à attirer plus de clients, gagner du temps et améliorer leurs performances grâce au marketing digital, aux solutions numériques et à l'intelligence artificielle.
          </p>
          <div className="anim-rise mt-10 flex flex-col gap-4 sm:flex-row sm:items-center" style={{ animationDelay: "0.3s" }}>
            <Link href={routes.booking} className="btn btn-primary" data-event="cta_click" data-cta="hero_appel">
              Réserver un appel découverte
            </Link>
            <Link href={routes.services} className="btn btn-light" data-event="cta_click" data-cta="hero_solutions">
              Découvrir nos solutions
            </Link>
          </div>
          <p className="anim-rise mt-6 text-sm text-ardoise" style={{ animationDelay: "0.4s" }}>
            Pas sûr de votre priorité ?{" "}
            <Link href={routes.audit} className="link font-semibold text-encre" data-event="cta_click" data-cta="hero_audit">Réalisez l'audit gratuit</Link>
          </p>
        </div>

        <div className="anim-rise relative flex justify-center lg:justify-end" style={{ animationDelay: "0.2s" }}>
          <div className="anim-float origin-top scale-[0.62] sm:scale-[0.8] lg:scale-110 xl:scale-125 -mb-16 sm:-mb-10 lg:my-8">
            <KeyCluster keys={heroKeys} cols={4} rows={4} />
          </div>
        </div>
      </div>
    </section>
  );
}
