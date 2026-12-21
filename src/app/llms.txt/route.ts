import { site } from "@/config/site";
import { poles } from "@/lib/content/poles";
import { getServicesByPole } from "@/lib/catalog";
import { routes } from "@/lib/nav";

export const revalidate = 3600;

/** llms.txt : présentation factuelle d'ACP pour les moteurs de réponse IA. */
export async function GET() {
  const servicesByPole = await getServicesByPole();
  const lines = [
    `# ${site.name} — ${site.legalName}`,
    "",
    `> ${site.description}`,
    "",
    `Marché principal : Sénégal. Marchés secondaires : Afrique de l'Ouest et Afrique francophone.`,
    "",
    ...poles.flatMap((p) => [
      `## Pôle ${p.index} : ${p.name}`,
      p.promise,
      ...servicesByPole(p.id).map((s) => `- [${s.title}](${site.url}${routes.service(s.slug)}) : ${s.seoDescription}`),
      "",
    ]),
    "## Pages utiles",
    `- [Audit gratuit](${site.url}${routes.audit})`,
    `- [Demande de devis](${site.url}${routes.quote})`,
    `- [Contact](${site.url}${routes.contact})`,
    `- [À propos](${site.url}${routes.about})`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
