import { CtaBand } from "@/components/CtaBand";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/config/site";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "À propos d'ACP, Agence de Croissance & Performance",
  description: "ACP accompagne les entreprises, entrepreneurs, PME et organisations du Sénégal et d'Afrique de l'Ouest dans leur développement commercial et leur transformation digitale.",
  path: routes.about,
});

const goals = ["Augmenter leur chiffre d'affaires", "Attirer de nouveaux clients", "Gagner du temps", "Réduire leurs coûts", "Améliorer leur productivité", "Moderniser leur organisation", "Développer leur présence digitale"];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Agence de Croissance & Performance" intro={site.promise} crumbs={[{ name: "À propos", path: routes.about }]} />
      <section className="bg-white py-20 sm:py-28">
        <div className="shell grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="text-3xl font-semibold tracking-tight">Ce que nous faisons</h2>
          <div className="space-y-5 text-lg text-ardoise">
            <p>ACP accompagne les entreprises, entrepreneurs, PME et organisations dans leur développement commercial, leur transformation digitale et l'amélioration de leurs performances.</p>
            <p>Nous combinons stratégie, marketing digital, création de solutions numériques, automatisation et intelligence artificielle. Notre marché principal est le Sénégal ; nous intervenons aussi en Afrique de l'Ouest et en Afrique francophone.</p>
          </div>
        </div>
      </section>
      <section className="bg-brume py-20 sm:py-28">
        <div className="shell">
          <h2 className="h-section max-w-[18ch]">Nous aidons les entreprises à :</h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[1.75rem] bg-trait sm:grid-cols-2 lg:grid-cols-4">
            {goals.map((g) => <li key={g} className="bg-white p-7 text-lg font-semibold tracking-tight">{g}</li>)}
          </ul>
        </div>
      </section>
      <section className="bg-white py-20 sm:py-28">
        <div className="shell">
          <div className="rounded-[1.75rem] border border-dashed border-encre/25 p-8">
            <p className="font-semibold">Équipe et histoire d'ACP : contenu à fournir</p>
            <p className="measure mt-2 text-sm text-ardoise">Fondateur, équipe, date de création et valeurs seront ajoutés à partir des informations transmises par ACP. Rien n'est inventé.</p>
          </div>
        </div>
      </section>
      <CtaBand ctaId="a_propos" />
    </>
  );
}
