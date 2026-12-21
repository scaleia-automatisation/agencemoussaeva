import { Fill, LegalPage } from "@/components/LegalPage";
import { getSiteSettings } from "@/lib/settings";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Politique de confidentialité", description: "Comment ACP collecte, utilise et protège vos données personnelles.", path: routes.privacy });

export default async function Page() {
  const s = await getSiteSettings();
  return (
    <LegalPage title="Politique de confidentialité" path={routes.privacy} updated="à dater lors de la validation">
      <div><h2>Responsable du traitement</h2><p><Fill value={s.legal.companyName} label="raison sociale" />, ACP. Contact pour toute question relative à vos données : <Fill value={s.contact.email} label="email dédié aux données personnelles" />.</p></div>
      <div><h2>Cadre légal</h2><p>Les traitements sont réalisés conformément à la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel et aux textes en vigueur, sous le contrôle de la Commission de protection des données personnelles (CDP). Lorsque des personnes situées dans l'Union européenne sont concernées, le Règlement général sur la protection des données (RGPD) s'applique également.</p><p><Fill value={null} label="numéro de déclaration ou d'autorisation auprès de la CDP, le cas échéant" /></p></div>
      <div><h2>Données collectées</h2><ul>
        <li>Formulaires de contact, de devis et d'audit : nom, entreprise, email, téléphone, pays, ville, secteur, besoins exprimés.</li>
        <li>Prise de rendez-vous : coordonnées et créneau choisi.</li>
        <li>Mesure d'audience, uniquement avec votre consentement : pages consultées, source de visite, événements de navigation.</li>
      </ul></div>
      <div><h2>Finalités</h2><ul>
        <li>Répondre à vos demandes et établir des devis ou rapports d'audit.</li>
        <li>Organiser les rendez-vous.</li>
        <li>Envoyer des communications commerciales, uniquement si vous y avez consenti. Chaque email contient un lien de désinscription.</li>
        <li>Améliorer le site à partir de statistiques de fréquentation.</li>
      </ul></div>
      <div><h2>Durées de conservation</h2><p><Fill value={null} label="durées de conservation par catégorie de données (ex. prospects, clients, statistiques)" /></p></div>
      <div><h2>Destinataires et sous-traitants</h2><p>Vos données sont destinées à ACP. Elles peuvent être traitées par des prestataires techniques (hébergement, base de données, envoi d'emails, agenda, intelligence artificielle) liés par des obligations de confidentialité. <Fill value={null} label="liste des sous-traitants et pays de transfert" /></p></div>
      <div><h2>Vos droits</h2><p>Vous disposez d'un droit d'accès, de rectification, d'opposition et de suppression de vos données. Pour l'exercer, écrivez à <Fill value={s.contact.email} label="email de contact" />. Vous pouvez également saisir la CDP.</p></div>
      <div><h2>Sécurité</h2><p>Les données sont chiffrées en transit, l'accès à l'administration est protégé par authentification et les droits d'accès sont limités au strict nécessaire.</p></div>
    </LegalPage>
  );
}
