import { PageHeader } from "@/components/PageHeader";
import { Upcoming } from "@/components/Upcoming";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Audit digital gratuit pour votre entreprise",
  description: "Réalisez votre audit digital gratuit avec ACP : présence en ligne, site web, référencement, visibilité locale et opportunités d'automatisation et d'IA. Rapport personnalisé.",
  path: routes.audit,
});

const analysed = [
  "Présentation de votre entreprise",
  "Présence digitale et réseaux sociaux publics",
  "Site web et expérience utilisateur",
  "Référencement sur Google",
  "Visibilité locale",
  "Opportunités commerciales",
  "Opportunités d'automatisation",
  "Opportunités d'intelligence artificielle",
  "Points forts et points faibles",
  "Plan d'action priorisé",
];

const steps = [
  { t: "Vous décrivez votre entreprise", d: "Nom, site, secteur, objectifs et difficultés. Environ trois minutes." },
  { t: "Nous analysons les informations publiques", d: "Site web, référencement, réseaux sociaux et présence locale, uniquement à partir de sources accessibles et autorisées." },
  { t: "Vous recevez votre rapport", d: "Un rapport PDF personnalisé avec vos priorités et un plan d'action." },
];

export default function AuditPage() {
  return (
    <>
      <PageHeader
        title="Réalisez votre audit gratuit"
        intro="Découvrez en quelques minutes où se trouvent vos meilleures opportunités de croissance : visibilité, site web, référencement, automatisation et intelligence artificielle."
        crumbs={[{ name: "Audit gratuit", path: routes.audit }]}
      />
      <section className="bg-white py-20 sm:py-28">
        <div className="shell grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Comment ça marche</h2>
            <ol className="mt-8 space-y-8">
              {steps.map((s, i) => (
                <li key={s.t} className="grid grid-cols-[2.5rem_1fr] gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-encre/20 text-sm tabular-nums">{i + 1}</span>
                  <div><p className="text-lg font-semibold">{s.t}</p><p className="mt-1 text-ardoise">{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Ce que nous analysons</h2>
            <ul className="mt-8 grid gap-x-6 sm:grid-cols-2">
              {analysed.map((a) => <li key={a} className="border-t border-trait py-3 text-[0.97rem]">{a}</li>)}
            </ul>
            <p className="mt-6 text-sm text-ardoise">Lorsqu'une information n'est pas accessible publiquement, le rapport le signale au lieu de la supposer. Les notes ne sont attribuées que selon une méthode de notation définie et expliquée.</p>
          </div>
        </div>
      </section>
      <section id="formulaire" className="bg-white pb-24">
        <div className="shell">
          <Upcoming
            title="L'audit en ligne ouvre très prochainement."
            text="Notre outil d'analyse automatique est en cours de finalisation. Vous pouvez déjà demander votre audit : nous le réalisons et vous envoyons le rapport."
            whatsappMessage="Bonjour ACP, je souhaite réaliser l'audit gratuit de mon entreprise."
          />
        </div>
      </section>
    </>
  );
}
