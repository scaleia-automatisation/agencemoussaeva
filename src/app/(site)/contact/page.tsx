import { Mail } from "lucide-react";
import { ContactChannels } from "@/components/ContactChannels";
import { Visuel } from "@/components/Visuel";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { getSiteSettings } from "@/lib/settings";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact et rendez-vous",
  description: "Contactez ACP par WhatsApp, email ou téléphone, ou réservez un appel découverte gratuit de 30 minutes.",
  path: routes.contact,
});

export default async function ContactPage() {
  const { contact: c } = await getSiteSettings();
  const place = [c.street, c.city, c.country].filter(Boolean).join(", ");
  return (
    <>
      <PageHeader title="Parlons de votre projet" intro="Choisissez le canal qui vous convient. Nous répondons rapidement, en français, avec des réponses concrètes." crumbs={[{ name: "Contact", path: routes.contact }]} />
      <section className="py-20 sm:py-28" aria-labelledby="formulaire-contact">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 id="formulaire-contact" className="h-section max-w-[12ch]">Écrivez-nous</h2>
            <p className="lede mt-6 max-w-md text-ardoise">Décrivez votre besoin en quelques lignes. Pour un chiffrage, le <a href="/devis" className="link font-semibold text-encre">configurateur de devis</a> est plus rapide.</p>
            <div className="card-pop mt-10 hidden aspect-[3/2] max-w-md overflow-hidden rounded-[1.75rem] lg:block">
              <Visuel cle="contact" alt="Illustration : enveloppe, téléphone et calendrier de rendez-vous" icone={Mail} />
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="bg-white py-20 sm:py-28">
        <div className="shell">
          <ContactChannels />
          {place && <p className="mt-8 text-ardoise">Adresse : {place}{c.openingHours ? `. ${c.openingHours}` : ""}</p>}
        </div>
      </section>
      <section id="rendez-vous" className="scroll-mt-20 bg-brume py-20 sm:py-28">
        <div className="shell grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h-section max-w-[14ch]">Réserver un appel découverte</h2>
            <p className="lede mt-6 text-ardoise">Un appel gratuit de 30 minutes pour comprendre votre activité, vos objectifs, et voir si nous pouvons vous aider.</p>
          </div>
          <ul className="space-y-4 self-end">
            {["Durée : 30 minutes, sans engagement", "Horaires affichés selon votre fuseau horaire (référence Africa/Dakar)", "Lien de visioconférence envoyé par email lorsque l'option est activée", "Annulation ou modification possible depuis l'email de confirmation"].map((t) => (
              <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />{t}</li>
            ))}
          </ul>
          <div className="rounded-[1.75rem] border border-trait bg-white p-7 sm:p-10 lg:col-span-2">
            <p className="text-xl font-semibold tracking-tight">La réservation en ligne ouvre très prochainement.</p>
            <p className="measure mt-2 text-ardoise">Elle affichera uniquement les créneaux réellement disponibles dans notre agenda. En attendant, proposez-nous un créneau via l'un des canaux ci-dessus.</p>
          </div>
        </div>
      </section>
    </>
  );
}
