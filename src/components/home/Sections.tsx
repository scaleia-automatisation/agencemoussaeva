import { ArrowRight, Eye, MonitorSmartphone, Ruler, Target, Timer, Users, UsersRound, Wallet, Workflow } from "lucide-react";
import Link from "next/link";
import { KeyCluster, type KeyTone } from "@/components/Keys";
import { Quiz } from "@/components/home/Quiz";
import { poles } from "@/lib/content/poles";
import type { ServicePage, Tool } from "@/lib/content/types";
import { getServices } from "@/lib/catalog";
import { routes } from "@/lib/nav";

/* ───────── Bandeau des outils : noms en toutes lettres, défilement lent ───────── */
export function ToolsStrip({ tools }: { tools: Tool[] }) {
  if (tools.length === 0) return null;
  const row = [...tools, ...tools];
  return (
    <section aria-label="Outils que nous utilisons" className="border-y-[1.5px] border-nuit bg-white py-5">
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="anim-marquee flex w-max items-center gap-14 pr-14">
          {row.map((t, i) => (
            <li key={`${t.slug}-${i}`} aria-hidden={i >= tools.length || undefined} className="flex items-center gap-3 whitespace-nowrap">
              {t.logo ? (
                <img src={t.logo} alt={i < tools.length ? `Logo ${t.name}` : ""} className="h-7 w-auto" loading="lazy" />
              ) : (
                <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-encre/80">{t.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Quiz d'orientation ───────── */
export async function QuizSection() {
  const services = (await getServices()).map((s) => ({ slug: s.slug, navLabel: s.navLabel, intro: s.intro }));
  return (
    <section className="relative isolate overflow-hidden py-24 sm:py-32" aria-labelledby="quiz-titre">
      <div className="bloom right-[-10%] top-[20%] h-[28rem] w-[28rem] bg-ciel" />
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div className="relative">
          <h2 id="quiz-titre" className="h-section max-w-[13ch]">Par où commencer ? Trois questions suffisent.</h2>
          <p className="lede mt-6 max-w-md text-ardoise">
            Répondez en trente secondes : nous vous indiquons le service qui aura le plus d'effet sur votre activité. Rien n'est enregistré.
          </p>
          <svg viewBox="0 0 220 120" className="mt-8 hidden h-28 w-52 text-nuit lg:block" aria-hidden="true">
            <path d="M8 20 C 70 0, 140 20, 150 60 C 158 92, 120 100, 112 78 C 104 56, 150 50, 204 96" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M186 98 L206 98 L200 78" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <Quiz services={services} />
      </div>
    </section>
  );
}

/* ───────── Les services, en grandes cartes colorées ───────── */
const look: Record<string, { card: string; key: KeyTone; word: string; dark?: boolean }> = {
  "acquisition-developpement-commercial": { card: "bg-[linear-gradient(135deg,#ffeadf,#ffc6a9)]", key: "bleu", word: "Leads" },
  "communication-digitale-visibilite": { card: "bg-[linear-gradient(135deg,#ffe8ef,#ffbccf)]", key: "lilas", word: "Social" },
  "creation-web-solutions-digitales": { card: "bg-[linear-gradient(135deg,#fff4de,#ffd894)]", key: "blanc", word: "Web" },
  "automatisation-intelligence-artificielle": { card: "bg-[radial-gradient(80%_90%_at_85%_50%,#5a2414,#080b12_70%)]", key: "signal", word: "IA", dark: true },
  "conseil-transformation-entreprises": { card: "bg-[linear-gradient(135deg,#ffffff,#f7e9e1)]", key: "nuit", word: "Plan" },
};

function ServiceCard({ s, flip, anchor }: { s: ServicePage; flip: boolean; anchor?: string }) {
  const l = look[s.slug] ?? { card: "bg-white", key: "bleu" as KeyTone, word: s.navLabel.slice(0, 3) };
  const pole = poles.find((p) => p.id === s.pole);
  const prestations = s.prestations.filter((x) => x.active).slice(0, 4);
  return (
    <article
      id={anchor}
      className={`${l.card} ${l.dark ? "on-dark text-white" : ""} grid scroll-mt-28 grid-cols-1 items-center gap-8 overflow-hidden rounded-[2.25rem] border-[1.5px] border-nuit p-7 shadow-[8px_8px_0_var(--color-nuit)] sm:p-12 lg:grid-cols-2 lg:gap-12`}
    >
      <div className={flip ? "lg:order-2" : ""}>
        {pole && <p className={`text-sm font-semibold ${l.dark ? "text-sable" : "text-ardoise"}`}>{pole.name}</p>}
        <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,2.75rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">{s.navLabel}</h3>
        <p className={`mt-5 max-w-[34rem] ${l.dark ? "text-white/80" : "text-encre/80"}`}>{s.intro}</p>
        {prestations.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-2">
            {prestations.map((x) => (
              <li key={x.id} className={`rounded-full border px-3.5 py-1.5 text-sm ${l.dark ? "border-white/25" : "border-nuit/20 bg-white/60"}`}>{x.name}</li>
            ))}
          </ul>
        )}
        <Link href={routes.service(s.slug)} className="btn btn-light mt-9" data-event="cta_click" data-cta={`service_${s.slug}`}>
          Découvrir ce service
        </Link>
      </div>
      <div className={`flex justify-center ${flip ? "lg:order-1" : ""}`}>
        <div className="anim-float origin-center -my-12 scale-[0.7] sm:my-0 sm:scale-100">
          <KeyCluster keys={[{ x: 0, y: 0, w: 2, h: 2, tone: l.key, label: l.word, size: "xl" }]} cols={2} rows={2} unit={140} thickness={22} />
        </div>
      </div>
    </article>
  );
}

export async function ServiceCards() {
  const services = await getServices();
  const seen = new Set<string>();
  return (
    <section className="py-24 sm:py-32" aria-labelledby="services-titre">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 id="services-titre" className="h-section max-w-[15ch]">Trois pôles, cinq façons de faire grandir votre entreprise.</h2>
          <p className="lede max-w-md text-ardoise lg:justify-self-end">
            Marketing et acquisition, web et applications, IA et performance : chaque service peut intervenir seul ou avec les autres.
          </p>
        </div>
        <div className="mt-16 grid gap-10">
          {services.map((s, i) => {
            const anchor = seen.has(s.pole) ? undefined : `pole-${s.pole}`;
            seen.add(s.pole);
            return <ServiceCard key={s.slug} s={s} flip={i % 2 === 1} anchor={anchor} />;
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Frictions ───────── */
const frictions = [
  { icon: Users, pain: "Manque de clients", answer: "Un système d'acquisition qui génère des demandes chaque mois, mesuré de bout en bout.", href: routes.service("acquisition-developpement-commercial") },
  { icon: Eye, pain: "Manque de visibilité", answer: "Une marque claire, des réseaux sociaux animés et une présence sur Google et les moteurs IA.", href: routes.service("communication-digitale-visibilite") },
  { icon: Timer, pain: "Du temps perdu sur les tâches répétitives", answer: "Des automatisations qui prennent en charge la saisie, les relances et les réponses fréquentes.", href: routes.service("automatisation-intelligence-artificielle") },
  { icon: Wallet, pain: "Des coûts opérationnels trop élevés", answer: "Des processus simplifiés et des outils qui font plus avec les mêmes équipes.", href: routes.service("automatisation-intelligence-artificielle") },
  { icon: Workflow, pain: "Des processus de travail inefficaces", answer: "Un audit de votre organisation et une feuille de route d'amélioration priorisée.", href: routes.service("conseil-transformation-entreprises") },
  { icon: MonitorSmartphone, pain: "Difficile de digitaliser son activité", answer: "Un site, une boutique ou une application sur mesure, et un accompagnement pour l'adopter.", href: routes.service("creation-web-solutions-digitales") },
];

export function Frictions() {
  return (
    <section className="bg-white py-24 sm:py-32" aria-labelledby="frictions-titre">
      <div className="shell">
        <h2 id="frictions-titre" className="h-section max-w-[17ch]">Ce qui freine votre croissance a une réponse.</h2>
        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {frictions.map((f) => (
            <li key={f.pain}>
              <Link href={f.href} className="group flex h-full flex-col rounded-[1.75rem] border-[1.5px] border-encre/15 bg-brume p-7 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-nuit hover:shadow-[6px_6px_0_var(--color-nuit)]">
                <f.icon aria-hidden="true" className="h-7 w-7 text-bleu" strokeWidth={1.75} />
                <span className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">{f.pain}</span>
                <span className="mt-3 text-ardoise">{f.answer}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-bleu">Voir la solution <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Pourquoi ACP ───────── */
const reasons = [
  { icon: Target, title: "Orientés résultats", text: "Chaque action part d'un objectif mesurable : demandes reçues, ventes, heures gagnées. Nous suivons ces indicateurs avec vous." },
  { icon: UsersRound, title: "Une équipe, toutes les compétences", text: "Marketing, web, automatisation et IA sous le même toit. Vous n'avez plus à coordonner plusieurs prestataires." },
  { icon: Ruler, title: "Des solutions à votre mesure", text: "Nous partons de votre réalité : votre marché, votre budget, vos outils. Pas de solution standard plaquée sur votre entreprise." },
  { icon: Eye, title: "La transparence comme règle", text: "Des estimations claires, des hypothèses écrites, et uniquement des résultats vérifiés dans nos études de cas." },
];

export function WhyAcp() {
  return (
    <section className="relative isolate overflow-hidden py-24 sm:py-32" aria-labelledby="pourquoi-titre">
      <div className="bloom left-[-8%] top-[10%] h-[26rem] w-[26rem] bg-lagon" />
      <div className="shell grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="pourquoi-titre" className="h-section max-w-[12ch]">Pourquoi choisir ACP ?</h2>
          <p className="lede mt-6 max-w-md text-ardoise">Plus de croissance. Moins de contraintes. Plus de performance.</p>
        </div>
        <dl className="grid gap-6 sm:grid-cols-2">
          {reasons.map((r) => (
            <div key={r.title} className="card-pop p-8">
              <dt className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl border-[1.5px] border-nuit bg-ciel"><r.icon aria-hidden="true" className="h-6 w-6 text-bleu-fonce" strokeWidth={1.75} /></span>
                {r.title}
              </dt>
              <dd className="mt-3 text-ardoise">{r.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────── Méthode ───────── */
const steps = [
  { title: "Comprendre vos besoins", text: "Un échange pour saisir votre activité, vos clients et vos objectifs." },
  { title: "Identifier les opportunités", text: "Nous repérons les leviers les plus rentables, chiffres à l'appui." },
  { title: "Concevoir la bonne solution", text: "Une proposition claire : périmètre, délais, budget." },
  { title: "Déployer", text: "Mise en place, tests et formation de vos équipes." },
  { title: "Mesurer et optimiser", text: "Suivi des indicateurs et améliorations continues." },
];

export function Method() {
  return (
    <section className="bg-white py-24 sm:py-32" aria-labelledby="methode-titre">
      <div className="shell">
        <h2 id="methode-titre" className="h-section max-w-[14ch]">Notre méthode, en cinq étapes.</h2>
        <ol className="mt-16 grid gap-5 md:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.title} className={`flex flex-col rounded-[1.5rem] border-[1.5px] p-6 ${i === steps.length - 1 ? "border-nuit bg-nuit text-white" : "border-encre/15 bg-brume"}`}>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] font-[family-name:var(--font-display)] text-lg font-extrabold ${i === steps.length - 1 ? "border-signal bg-signal text-nuit" : "border-nuit bg-white shadow-[3px_3px_0_var(--color-nuit)]"}`}>
                {i + 1}
              </span>
              <h3 className="mt-6 text-lg font-bold leading-snug">{s.title}</h3>
              <p className={`mt-2 text-[0.97rem] ${i === steps.length - 1 ? "text-sable" : "text-ardoise"}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
