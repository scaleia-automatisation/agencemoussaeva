import { Fill, LegalPage } from "@/components/LegalPage";
import { getSiteSettings } from "@/lib/settings";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Conditions générales de vente et de services", description: "Conditions générales de vente et de prestation de services d'ACP.", path: routes.terms });

export default async function Page() {
  const s = await getSiteSettings();
  return (
    <LegalPage title="Conditions générales de vente et de services" path={routes.terms} updated="à dater lors de la validation">
      <div><h2>Objet</h2><p>Les présentes conditions régissent les prestations proposées par <Fill value={s.legal.companyName} label="raison sociale" /> (ACP) : marketing et acquisition, création web et applications, automatisation, intelligence artificielle, conseil et formation.</p></div>
      <div><h2>Devis et commande</h2><p>Les estimations générées en ligne sont indicatives. Seul un devis validé par ACP et accepté par écrit par le client vaut commande. <Fill value={null} label="durée de validité des devis" /></p></div>
      <div><h2>Prix et paiement</h2><p>Les prix sont exprimés en francs CFA (FCFA). <Fill value={null} label="régime de TVA, acompte, échéancier, moyens de paiement acceptés, pénalités de retard" /></p></div>
      <div><h2>Exécution des prestations</h2><p><Fill value={null} label="délais, obligations du client (fourniture des contenus, accès), recette et validation" /></p></div>
      <div><h2>Abonnements et maintenance</h2><p><Fill value={null} label="durée d'engagement, reconduction, résiliation" /></p></div>
      <div><h2>Propriété intellectuelle</h2><p><Fill value={null} label="conditions de cession des droits sur les livrables après paiement intégral" /></p></div>
      <div><h2>Responsabilité</h2><p>ACP est tenue à une obligation de moyens. Aucun positionnement dans les moteurs de recherche ni aucune citation par un moteur IA ne peut être garanti.</p></div>
      <div><h2>Droit applicable et litiges</h2><p><Fill value={null} label="droit applicable (OHADA / droit sénégalais) et juridiction compétente" /></p></div>
    </LegalPage>
  );
}
