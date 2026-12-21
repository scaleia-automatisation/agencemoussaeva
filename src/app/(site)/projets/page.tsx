import { CtaBand } from "@/components/CtaBand";
import { PageHeader } from "@/components/PageHeader";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { getProjects } from "@/lib/catalog";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Nos projets et réalisations",
  description: "Les réalisations d'ACP : automatisation, IA, sites web, e-commerce, applications, marketing digital et identité visuelle. Contexte, solution et résultats vérifiés.",
  path: routes.projects,
});

export default async function ProjectsPage() {
  const publishedProjects = await getProjects();
  return (
    <>
      <PageHeader title="Nos projets et réalisations" intro="Chaque réalisation présente le contexte, l'objectif, la solution apportée et uniquement des résultats vérifiés." crumbs={[{ name: "Projets", path: routes.projects }]} />
      <section className="bg-brume py-20 sm:py-28">
        <div className="shell"><ProjectsGallery projects={publishedProjects} /></div>
      </section>
      <CtaBand ctaId="projets" />
    </>
  );
}
