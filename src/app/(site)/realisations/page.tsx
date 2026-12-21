import Link from "next/link";
import { ArrowUpRight, Bot, LayoutTemplate, Megaphone, Palette, ShieldCheck, ShoppingBag, Smartphone, type LucideIcon } from "lucide-react";
import { CtaBand } from "@/components/CtaBand";
import { PageHeader } from "@/components/PageHeader";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { Visuel } from "@/components/Visuel";
import { getProjects } from "@/lib/catalog";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";
import type { CleVisuel } from "@/lib/visuels";

export const metadata = pageMetadata({
  title: "Nos réalisations",
  description: "Sites web, e-commerce, applications, automatisation et IA, marketing digital, identité visuelle : ce qu'ACP conçoit pour les entreprises, et ses études de cas publiées avec l'accord des clients.",
  path: routes.projects,
});

type TypeRealisation = { titre: string; texte: string; livrables: string[]; icone: LucideIcon; visuel: CleVisuel; fond: "peche" | "rose" | "abricot"; service: string };

const types: TypeRealisation[] = [
  { titre: "Sites vitrines", texte: "Un site rapide et clair qui présente votre offre et transforme les visites en demandes de contact.", livrables: ["Maquette sur mesure", "Rédaction et SEO", "Formulaires et WhatsApp"], icone: LayoutTemplate, visuel: "type-site-vitrine", fond: "peche", service: "creation-web-solutions-digitales" },
  { titre: "Boutiques en ligne", texte: "Un catalogue, un panier et un paiement adaptés aux habitudes de vos clients, avec le suivi des commandes.", livrables: ["Catalogue produits", "Paiement mobile et carte", "Suivi des commandes"], icone: ShoppingBag, visuel: "type-ecommerce", fond: "rose", service: "creation-web-solutions-digitales" },
  { titre: "Applications et plateformes", texte: "Des outils métier, espaces clients et applications mobiles conçus autour de vos processus.", livrables: ["Espace client", "Tableaux de bord", "Application mobile"], icone: Smartphone, visuel: "type-application", fond: "abricot", service: "creation-web-solutions-digitales" },
  { titre: "Automatisation et IA", texte: "Des assistants et des automatisations qui répondent, relancent et classent à la place de vos équipes.", livrables: ["Assistant WhatsApp", "Relances automatiques", "Synchronisation des outils"], icone: Bot, visuel: "type-automatisation", fond: "peche", service: "automatisation-intelligence-artificielle" },
  { titre: "Campagnes marketing", texte: "Des campagnes publicitaires et des tunnels de vente mesurés, pour investir là où cela rapporte.", livrables: ["Publicité Meta et Google", "Landing pages", "Suivi des conversions"], icone: Megaphone, visuel: "type-marketing", fond: "rose", service: "acquisition-developpement-commercial" },
  { titre: "Identité visuelle", texte: "Un logo, une charte et des supports cohérents pour une marque reconnaissable partout.", livrables: ["Logo et charte", "Supports imprimés", "Modèles réseaux sociaux"], icone: Palette, visuel: "type-identite", fond: "abricot", service: "communication-digitale-visibilite" },
];

export default async function RealisationsPage() {
  const publiees = await getProjects();
  return (
    <>
      <PageHeader
        title="Nos réalisations"
        intro="Ce que nous concevons pour les entreprises, et nos études de cas publiées avec l'accord écrit de nos clients."
        crumbs={[{ name: "Réalisations", path: routes.projects }]}
      />

      {publiees.length > 0 && (
        <section className="bg-brume py-20 sm:py-28" aria-labelledby="etudes-de-cas">
          <div className="shell">
            <h2 id="etudes-de-cas" className="h-section">Études de cas</h2>
            <div className="mt-10"><ProjectsGallery projects={publiees} /></div>
          </div>
        </section>
      )}

      <section className="py-20 sm:py-28" aria-labelledby="ce-que-nous-realisons">
        <div className="shell">
          <h2 id="ce-que-nous-realisons" className="h-section max-w-[20ch]">Ce que nous réalisons</h2>
          <p className="measure mt-4 text-lg text-ardoise">Six familles de projets, souvent combinées : un site qui attire, des outils qui font gagner du temps, une marque qui inspire confiance.</p>
          <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {types.map((t) => (
              <li key={t.titre} className="card-pop flex flex-col overflow-hidden rounded-[1.75rem] bg-white">
                <div className="aspect-[4/3] border-b-[1.5px] border-nuit">
                  <Visuel cle={t.visuel} alt={`Illustration : ${t.titre.toLowerCase()}`} icone={t.icone} fond={t.fond} />
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="flex items-center gap-3 text-xl font-semibold tracking-tight">
                    <t.icone aria-hidden="true" className="h-5 w-5 shrink-0 text-bleu" strokeWidth={2} />
                    {t.titre}
                  </h3>
                  <p className="mt-3 text-ardoise">{t.texte}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {t.livrables.map((l) => <li key={l} className="rounded-full border border-trait bg-brume px-3 py-1 text-xs">{l}</li>)}
                  </ul>
                  <Link href={routes.service(t.service)} className="link mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-bleu">
                    Voir le service <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {publiees.length === 0 && (
            <div className="mt-16 flex flex-col gap-5 rounded-[1.75rem] border-[1.5px] border-dashed border-nuit/30 bg-brume p-8 sm:flex-row sm:items-start sm:p-10">
              <ShieldCheck aria-hidden="true" className="h-8 w-8 shrink-0 text-bleu" strokeWidth={1.75} />
              <div>
                <p className="text-xl font-semibold tracking-tight">Nos études de cas arrivent.</p>
                <p className="measure mt-2 text-ardoise">Nous publions une réalisation uniquement avec l'accord écrit du client, et seulement des résultats vérifiés. Vous voulez des exemples proches de votre secteur ? Nous vous les montrons lors d'un appel découverte.</p>
                <Link href={routes.booking} className="btn btn-primary mt-6">Réserver un appel découverte</Link>
              </div>
            </div>
          )}
        </div>
      </section>
      <CtaBand ctaId="realisations" />
    </>
  );
}
