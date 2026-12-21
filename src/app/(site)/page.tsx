import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Frictions, Method, QuizSection, ServiceCards, ToolsStrip, WhyAcp } from "@/components/home/Sections";
import { Testimonials } from "@/components/home/Testimonials";
import { Hero } from "@/components/home/Hero";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { SectionHead } from "@/components/SectionHead";
import { publishedArticles } from "@/lib/content/collections";
import { getProjects, getTestimonials, getTools } from "@/lib/catalog";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "ACP — Agence digitale au Sénégal | Marketing, web et IA",
  description:
    "ACP, Agence de Croissance & Performance à Dakar : acquisition de clients, création de sites et d'applications, automatisation et intelligence artificielle pour les entreprises au Sénégal et en Afrique de l'Ouest.",
  path: "/",
});

export default async function HomePage() {
  const articles = publishedArticles.slice(0, 3);
  const [publishedProjects, publishedTools, publishedTestimonials] = await Promise.all([getProjects(), getTools(), getTestimonials()]);
  return (
    <>
      <Hero />
      <ToolsStrip tools={publishedTools} />
      <QuizSection />
      <ServiceCards />
      <Frictions />
      <WhyAcp />

      <section className="py-24 sm:py-32" aria-labelledby="projets-titre">
        <div className="shell">
          <SectionHead id="projets-titre" title="Nos projets et réalisations" link={publishedProjects.length ? { href: routes.projects, label: "Tous les projets" } : undefined} />
          <div className="mt-12"><ProjectsGallery projects={publishedProjects.slice(0, 4)} /></div>
        </div>
      </section>


      <Method />

      {/* Témoignages : la section n'apparaît que lorsqu'un témoignage réel, consenti et publié existe. */}
      <Testimonials items={publishedTestimonials} />

      {/* Articles récents : affichés dès qu'un article est publié depuis l'administration. */}
      {articles.length > 0 && (
        <section className="pb-24 sm:pb-32" aria-labelledby="blog-titre">
          <div className="shell">
            <SectionHead id="blog-titre" title="Conseils pour développer votre entreprise" link={{ href: routes.blog, label: "Tous les articles" }} />
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="card-pop group block p-7">
                    <p className="text-sm text-ardoise">{a.category}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug group-hover:text-bleu">{a.title}</h3>
                    <p className="mt-3 text-[0.95rem] text-ardoise">{a.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
