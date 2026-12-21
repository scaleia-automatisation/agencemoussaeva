import Link from "next/link";
import { KeyCluster } from "@/components/Keys";
import { routes } from "@/lib/nav";

/** Appel à l'action final : une grande carte dégradée, posée comme une touche, avec son ombre franche. */
export function CtaBand({
  title = "Votre entreprise a du potentiel. Donnons-lui les moyens de grandir.",
  text = "Parlez-nous de vos objectifs. Nous revenons vers vous avec une analyse claire et une proposition adaptée.",
  ctaId = "final",
}: { title?: string; text?: string; ctaId?: string }) {
  return (
    <section className="py-20 sm:py-28" aria-labelledby={`cta-${ctaId}`}>
      <div className="shell">
        <div className="on-dark relative isolate grid items-center gap-8 overflow-hidden rounded-[2.25rem] border-[1.5px] border-nuit bg-[linear-gradient(120deg,#1d4ed8_0%,#2563eb_45%,#0b78ae_100%)] p-8 text-white shadow-[8px_8px_0_var(--color-nuit)] sm:p-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="bloom right-[-10%] top-[-30%] h-[24rem] w-[24rem] bg-signal/50" />
          <div>
            <h2 id={`cta-${ctaId}`} className="h-section max-w-[18ch]">{title}</h2>
            <p className="lede mt-6 max-w-xl text-white/85">{text}</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row" style={{ ["--pop-color" as string]: "var(--color-nuit)" }}>
              <Link href={routes.quote} className="btn btn-light" data-event="cta_click" data-cta={`${ctaId}_devis`}>Demander un devis</Link>
              <Link href={routes.booking} className="btn btn-ghost" data-event="cta_click" data-cta={`${ctaId}_appel`}>Réserver un appel découverte</Link>
            </div>
          </div>
          <div className="hidden justify-center lg:flex">
            <KeyCluster
              keys={[
                { x: 0, y: 0, tone: "blanc", label: "Devis" },
                { x: 1, y: 0, tone: "signal", label: "Go", size: "lg" },
                { x: 0, y: 1, w: 2, tone: "nuit", label: "Appel" },
              ]}
              cols={2}
              rows={2}
              unit={120}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
