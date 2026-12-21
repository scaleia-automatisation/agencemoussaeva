import { PageHeader } from "@/components/PageHeader";
import { Upcoming } from "@/components/Upcoming";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Demande de devis : site web, marketing digital, IA",
  description: "Demandez un devis à ACP pour votre site web, votre boutique en ligne, votre application, votre communication digitale ou votre projet d'automatisation et d'IA.",
  path: routes.quote,
});

const steps = [
  { t: "Votre entreprise", d: "Vos coordonnées, votre secteur et la taille de votre structure." },
  { t: "Vos besoins", d: "Vous cochez les prestations qui vous intéressent, dans un ou plusieurs pôles." },
  { t: "Les précisions", d: "Des questions adaptées à chaque prestation choisie." },
  { t: "Budget et calendrier", d: "Une fourchette de budget en FCFA et le délai souhaité." },
  { t: "Votre estimation", d: "Un récapitulatif, une estimation et un PDF aux couleurs d'ACP." },
];

export default function QuotePage() {
  return (
    <>
      <PageHeader
        title="Demande de devis"
        intro="Décrivez votre projet en cinq étapes et obtenez une première estimation. Un conseiller ACP la valide avant toute proposition définitive."
        crumbs={[{ name: "Demande de devis", path: routes.quote }]}
      />
      <section className="bg-white py-20 sm:py-28">
        <div className="shell">
          <ol className="grid gap-8 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.t} className="border-t border-encre/20 pt-5">
                <p className="text-sm tabular-nums text-ardoise">Étape {i + 1}</p>
                <p className="mt-2 text-lg font-semibold">{s.t}</p>
                <p className="mt-2 text-[0.97rem] text-ardoise">{s.d}</p>
              </li>
            ))}
          </ol>
          <p className="measure mt-10 text-sm text-ardoise">L'estimation générée en ligne est indicative. Elle ne constitue pas un engagement contractuel : le devis définitif est établi et validé par un conseiller ACP.</p>
          <div className="mt-12">
            <Upcoming
              title="Le configurateur de devis ouvre très prochainement."
              text="En attendant, décrivez-nous votre projet : nous vous répondons avec une estimation détaillée."
              whatsappMessage="Bonjour ACP, je souhaite obtenir un devis pour mon projet."
            />
          </div>
        </div>
      </section>
    </>
  );
}
