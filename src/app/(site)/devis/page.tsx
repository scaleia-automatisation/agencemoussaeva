import { PageHeader } from "@/components/PageHeader";
import { QuoteConfigurator, type GroupeUI } from "@/components/forms/QuoteConfigurator";
import { Upcoming } from "@/components/Upcoming";
import { getCatalogueDevis } from "@/lib/devis/catalogue";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";
import { getDevisSettings, getSiteSettings } from "@/lib/settings";

export const metadata = pageMetadata({
  title: "Demande de devis : site web, marketing digital, IA",
  description: "Demandez un devis à ACP pour votre site web, votre boutique en ligne, votre application, votre communication digitale ou votre projet d'automatisation et d'IA.",
  path: routes.quote,
});

export default async function QuotePage() {
  const [groupes, reglages, settings] = await Promise.all([getCatalogueDevis(), getDevisSettings(), getSiteSettings()]);
  // Seules les données utiles à l'affichage partent vers le navigateur : les montants restent calculés côté serveur.
  const ui: GroupeUI[] = groupes
    .map((g) => ({
      slug: g.slug,
      titre: g.titre,
      prestations: g.prestations.map((p) => ({
        code: p.code, nom: p.nom, resume: p.resume,
        unite: p.tarifs.find((t) => t.unite)?.unite ?? null,
        options: p.tarifs.flatMap((t) => t.options),
      })),
    }))
    .filter((g) => g.prestations.length > 0);

  return (
    <>
      <PageHeader
        title="Demande de devis"
        intro="Décrivez votre projet en cinq étapes et obtenez une première estimation. Un conseiller ACP la valide avant toute proposition définitive."
        crumbs={[{ name: "Demande de devis", path: routes.quote }]}
      />
      <section className="py-16 sm:py-24">
        <div className="shell max-w-[60rem]">
          {ui.length > 0 ? (
            <QuoteConfigurator groupes={ui} fourchettes={reglages.fourchettes} whatsapp={settings.contact.whatsapp} />
          ) : (
            <Upcoming
              title="Le configurateur de devis est momentanément indisponible."
              text="Décrivez-nous votre projet par l'un des canaux ci-dessous : nous vous répondons avec une estimation détaillée."
              whatsappMessage="Bonjour ACP, je souhaite obtenir un devis pour mon projet."
            />
          )}
        </div>
      </section>
    </>
  );
}
