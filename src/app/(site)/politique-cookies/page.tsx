import { LegalPage } from "@/components/LegalPage";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Politique des cookies", description: "Les cookies utilisés sur le site ACP et la gestion de votre consentement.", path: routes.cookies });

export default function Page() {
  return (
    <LegalPage title="Politique des cookies" path={routes.cookies} updated="à dater lors de la validation">
      <div><h2>Ce qu'est un cookie</h2><p>Un cookie est un petit fichier déposé sur votre appareil lors de la visite d'un site. Il permet de mémoriser des informations sur votre navigation.</p></div>
      <div><h2>Cookies utilisés aujourd'hui</h2><p>À ce stade, le site ne dépose aucun cookie de mesure d'audience ni de publicité.</p></div>
      <div><h2>Cookies prévus</h2><ul>
        <li>Cookies strictement nécessaires : sécurité, mémorisation de votre choix de consentement. Ils ne requièrent pas de consentement.</li>
        <li>Mesure d'audience : déposés uniquement après votre accord.</li>
        <li>Publicité et réseaux sociaux : déposés uniquement après votre accord.</li>
      </ul><p>Un bandeau vous permettra d'accepter, de refuser ou de personnaliser ces cookies, et de modifier votre choix à tout moment.</p></div>
    </LegalPage>
  );
}
