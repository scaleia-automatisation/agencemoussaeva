import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Frictions, Method, Poles, WhyAcp } from "@/components/home/Sections";
import { Hero } from "@/components/home/Hero";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { SectionHead } from "@/components/SectionHead";
import { ToolsGrid } from "@/components/ToolsGrid";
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
      <Frictions />
      <Poles />
      <WhyAcp />

      <section className="bg-white py-24 sm:py-32" aria-labelledby="projets-titre">
        <div className="shell">
          <SectionHead id="projets-titre" title="Nos projets et réalisations" link={publishedProjects.length ? { href: routes.projects, label: "Tous les projets" } : undefined} />
          <div className="mt-12"><ProjectsGallery projects={publishedProjects.slice(0, 4)} /></div>
        </div>
      </section>

      <section className="bg-white pb-24 sm:pb-32" aria-labelledby="outils-titre">
        <div className="shell">
          <SectionHead
            id="outils-titre"
            title="Les outils avec lesquels nous construisons"
            text="Des technologies éprouvées, choisies pour leur fiabilité et leur coût, que nous connectons à vos outils existants."
            link={{ href: routes.tools, label: "Voir tous nos outils" }}
          />
          <div className="mt-12"><ToolsGrid tools={publishedTools} /></div>
        </div>
      </section>

      <Method />

      {/* Témoignages : la section n'apparaît que lorsqu'un témoignage réel, consenti et publié existe. */}
      {publishedTestimonials.length > 0 && (
        <section className="bg-white py-24 sm:py-32" aria-labelledby="temoignages-titre">
          <div className="shell">
            <SectionHead id="temoignages-titre" title="Ils nous font confiance" />
            <ul className="mt-12 grid gap-6 md:grid-cols-2">
              {publishedTestimonials.map((t) => (
                <li key={t.id} className="rounded-[1.75rem] border border-trait p-8">
                  <blockquote className="text-lg">« {t.quote} »</blockquote>
                  <p className="mt-6 font-semibold">{t.author}</p>
                  <p className="text-sm text-ardoise">{t.role}, {t.company}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Articles récents : affichés dès qu'un article est publié depuis l'administration. */}
      {articles.length > 0 && (
        <section className="bg-brume pb-24 sm:pb-32" aria-labelledby="blog-titre">
          <div className="shell">
            <SectionHead id="blog-titre" title="Conseils pour développer votre entreprise" link={{ href: routes.blog, label: "Tous les articles" }} />
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group block rounded-[1.75rem] border border-trait bg-white p-7">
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
