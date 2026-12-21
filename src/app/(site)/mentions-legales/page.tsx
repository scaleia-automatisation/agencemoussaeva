import { Fill, LegalPage } from "@/components/LegalPage";
import { getSiteSettings } from "@/lib/settings";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Mentions légales", description: "Mentions légales du site ACP, Agence de Croissance & Performance.", path: routes.legal });

export default async function Page() {
  const { legal: l, contact: c } = await getSiteSettings();
  return (
    <LegalPage title="Mentions légales" path={routes.legal} updated="à dater lors de la validation">
      <div><h2>Éditeur du site</h2>
        <p>Dénomination : <Fill value={l.companyName} label="raison sociale" /> (nom commercial : ACP, Agence de Croissance & Performance)</p>
        <p>Forme juridique : <Fill value={l.form} label="forme juridique (SARL, SUARL, SAS…)" /></p>
        <p>RCCM : <Fill value={l.rccm} label="numéro RCCM" /></p>
        <p>NINEA : <Fill value={l.ninea} label="NINEA" /></p>
        <p>Siège : <Fill value={[c.street, c.city, c.country].filter(Boolean).join(", ") || null} label="adresse du siège" /></p>
        <p>Email : <Fill value={c.email} label="email de contact" /> ; Téléphone : <Fill value={c.phone} label="téléphone" /></p>
        <p>Directeur de la publication : <Fill value={l.director} label="nom du directeur de la publication" /></p>
      </div>
      <div><h2>Hébergement</h2><p><Fill value={l.host} label="nom, adresse et contact de l'hébergeur" /></p></div>
      <div><h2>Propriété intellectuelle</h2><p>L'ensemble des contenus de ce site (textes, visuels, logos, éléments graphiques) est la propriété d'ACP ou de ses partenaires. Toute reproduction sans autorisation écrite préalable est interdite. Les marques et logos d'outils tiers cités appartiennent à leurs propriétaires respectifs.</p></div>
      <div><h2>Responsabilité</h2><p>ACP s'efforce de fournir des informations exactes et à jour. Les estimations de devis et rapports d'audit générés en ligne sont indicatifs et ne constituent pas un engagement contractuel.</p></div>
      <div><h2>Données personnelles</h2><p>Le traitement des données personnelles est décrit dans la politique de confidentialité.</p></div>
    </LegalPage>
  );
}
