import Link from "next/link";
import { routes } from "@/lib/nav";

/** Bandeau d'appel à l'action final : l'horizon revient, le point s'est élevé. */
export function CtaBand({
  title = "Votre entreprise a du potentiel. Donnons-lui les moyens de grandir.",
  text = "Parlez-nous de vos objectifs. Nous revenons vers vous avec une analyse claire et une proposition adaptée.",
  ctaId = "final",
}: { title?: string; text?: string; ctaId?: string }) {
  return (
    <section className="on-dark relative overflow-hidden bg-nuit text-white" aria-labelledby={`cta-${ctaId}`}>
      <div className="shell relative py-24 sm:py-32">
        <svg aria-hidden="true" viewBox="0 0 400 200" className="absolute right-6 top-10 hidden h-40 w-80 md:block">
          <path d="M0 190 H400" stroke="white" strokeOpacity="0.2" />
          <path d="M40 190 C 160 190, 230 150, 300 60" stroke="white" strokeOpacity="0.35" fill="none" strokeWidth="1.4" />
          <circle cx="306" cy="52" r="5" fill="#00B8D9" />
        </svg>
        <h2 id={`cta-${ctaId}`} className="h-section max-w-[18ch]">{title}</h2>
        <p className="lede mt-6 max-w-xl text-sable">{text}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={routes.quote} className="btn btn-light" data-event="cta_click" data-cta={`${ctaId}_devis`}>Demander un devis</Link>
          <Link href={routes.booking} className="btn btn-ghost" data-event="cta_click" data-cta={`${ctaId}_appel`}>Réserver un appel découverte</Link>
        </div>
      </div>
    </section>
  );
}
