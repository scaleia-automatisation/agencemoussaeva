import Link from "next/link";
import { PoleGlyph } from "@/components/PoleGlyph";
import { poles } from "@/lib/content/poles";
import { getServicesByPole } from "@/lib/catalog";
import { routes } from "@/lib/nav";

const frictions = [
  { pain: "Manque de clients", answer: "Un système d'acquisition qui génère des demandes chaque mois, mesuré de bout en bout.", href: routes.service("acquisition-developpement-commercial") },
  { pain: "Manque de visibilité", answer: "Une marque claire, des réseaux sociaux animés et une présence sur Google et les moteurs IA.", href: routes.service("communication-digitale-visibilite") },
  { pain: "Du temps perdu sur les tâches répétitives", answer: "Des automatisations qui prennent en charge la saisie, les relances et les réponses fréquentes.", href: routes.service("automatisation-intelligence-artificielle") },
  { pain: "Des coûts opérationnels trop élevés", answer: "Des processus simplifiés et des outils qui font plus avec les mêmes équipes.", href: routes.service("automatisation-intelligence-artificielle") },
  { pain: "Des processus de travail inefficaces", answer: "Un audit de votre organisation et une feuille de route d'amélioration priorisée.", href: routes.service("conseil-transformation-entreprises") },
  { pain: "Difficile de digitaliser son activité", answer: "Un site, une boutique ou une application sur mesure, et un accompagnement pour l'adopter.", href: routes.service("creation-web-solutions-digitales") },
];

export function Frictions() {
  return (
    <section className="bg-brume py-24 sm:py-32" aria-labelledby="frictions-titre">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 id="frictions-titre" className="h-section max-w-[15ch]">Ce qui freine votre croissance a une réponse.</h2>
          <p className="lede measure text-ardoise lg:justify-self-end">
            Six situations que nous rencontrons chez la plupart des dirigeants que nous accompagnons, et la façon dont nous les traitons.
          </p>
        </div>

        <div className="mt-14 border-t border-encre/15">
          <div className="hidden grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 py-4 text-sm text-ardoise md:grid">
            <p>Vous constatez</p>
            <p>Ce qu'ACP met en place</p>
          </div>
          <ul>
            {frictions.map((f) => (
              <li key={f.pain} className="border-t border-encre/10 first:border-encre/15">
                <Link
                  href={f.href}
                  className="group grid gap-2 py-6 transition-colors md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8 md:py-7"
                >
                  <span className="text-lg font-semibold tracking-tight md:text-xl">{f.pain}</span>
                  <span className="flex items-start justify-between gap-6 text-ardoise">
                    <span className="max-w-[46ch]">{f.answer}</span>
                    <svg viewBox="0 0 24 24" className="mt-1 h-5 w-5 shrink-0 text-bleu opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
                      <path d="M4 12h15m-5-6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export async function Poles() {
  const servicesByPole = await getServicesByPole();
  return (
    <section className="bg-white py-24 sm:py-32" aria-labelledby="poles-titre" style={{ ["--glyph-bg" as string]: "#fff" }}>
      <div className="shell">
        <h2 id="poles-titre" className="h-section max-w-[16ch]">Trois pôles, une seule exigence : vos résultats.</h2>
        <p className="lede measure mt-6 text-ardoise">
          Nous combinons stratégie, marketing, création de solutions numériques et intelligence artificielle. Chaque pôle peut intervenir seul ou avec les autres.
        </p>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {poles.map((p) => {
            const pages = servicesByPole(p.id);
            const prestations = pages.flatMap((s) => s.prestations.filter((x) => x.active));
            return (
              <article
                key={p.id}
                id={`pole-${p.id}`}
                className="group relative flex scroll-mt-28 flex-col rounded-[1.75rem] border border-trait bg-brume/60 p-7 transition-[border-color,background-color] duration-300 hover:border-encre/25 hover:bg-white sm:p-9"
              >
                <div className="flex items-start justify-between">
                  <span className="text-sm tabular-nums text-ardoise">Pôle {p.index}</span>
                  <PoleGlyph pole={p.id} className="h-16 w-24 text-encre" />
                </div>
                <h3 className="h-card mt-8 font-semibold">{p.name}</h3>
                <p className="mt-3 text-ardoise">{p.promise}</p>

                <ul className="mt-7 space-y-2.5">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex gap-3 text-[0.97rem]">
                      <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                      {b}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-trait pt-6">
                  <p className="text-sm text-ardoise">Prestations</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {prestations.map((x) => (
                      <li key={x.id} className="rounded-full border border-trait bg-white px-3 py-1 text-sm">{x.name}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto flex flex-col gap-1 pt-8">
                  {pages.map((s) => (
                    <Link key={s.slug} href={routes.service(s.slug)} className="link text-[0.95rem] font-semibold text-bleu" data-event="cta_click" data-cta={`pole_${s.slug}`}>
                      {s.navLabel}
                    </Link>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const reasons = [
  { title: "Orientés résultats", text: "Chaque action part d'un objectif mesurable : demandes reçues, ventes, heures gagnées. Nous suivons ces indicateurs avec vous." },
  { title: "Une équipe, toutes les compétences", text: "Marketing, web, automatisation et IA sous le même toit. Vous n'avez plus à coordonner plusieurs prestataires." },
  { title: "Des solutions à votre mesure", text: "Nous partons de votre réalité : votre marché, votre budget, vos outils. Pas de solution standard plaquée sur votre entreprise." },
  { title: "La transparence comme règle", text: "Des estimations claires, des hypothèses écrites, et uniquement des résultats vérifiés dans nos études de cas." },
];

export function WhyAcp() {
  return (
    <section className="on-dark bg-encre py-24 text-white sm:py-32" aria-labelledby="pourquoi-titre">
      <div className="shell grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="pourquoi-titre" className="h-section max-w-[12ch]">Pourquoi choisir ACP ?</h2>
          <p className="lede mt-6 max-w-md text-sable">{"Plus de croissance. Moins de contraintes. Plus de performance."}</p>
        </div>
        <dl className="grid gap-px overflow-hidden rounded-[1.75rem] bg-trait-nuit sm:grid-cols-2">
          {reasons.map((r) => (
            <div key={r.title} className="bg-encre p-8 sm:p-10">
              <dt className="text-lg font-semibold">{r.title}</dt>
              <dd className="mt-3 text-sable">{r.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const steps = [
  { title: "Comprendre vos besoins", text: "Un échange pour saisir votre activité, vos clients et vos objectifs." },
  { title: "Identifier les opportunités", text: "Nous repérons les leviers les plus rentables, chiffres à l'appui." },
  { title: "Concevoir la bonne solution", text: "Une proposition claire : périmètre, délais, budget." },
  { title: "Déployer", text: "Mise en place, tests et formation de vos équipes." },
  { title: "Mesurer et optimiser", text: "Suivi des indicateurs et améliorations continues." },
];

export function Method() {
  return (
    <section className="bg-brume py-24 sm:py-32" aria-labelledby="methode-titre">
      <div className="shell">
        <h2 id="methode-titre" className="h-section max-w-[14ch]">Notre méthode, en cinq étapes.</h2>
        <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
          <span aria-hidden="true" data-draw className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-encre/20 md:left-0 md:top-[7px] md:h-px md:w-full" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative pl-10 md:pl-0 md:pt-12">
              <span aria-hidden="true" className={`absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-2 md:top-0 ${i === steps.length - 1 ? "border-signal bg-signal" : "border-encre/40 bg-brume"}`} />
              <p className="text-sm tabular-nums text-ardoise">Étape {i + 1}</p>
              <h3 className="mt-2 text-lg font-semibold leading-snug">{s.title}</h3>
              <p className="mt-2 text-[0.97rem] text-ardoise">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
