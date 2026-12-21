import { CtaBand } from "@/components/CtaBand";
import { PageHeader } from "@/components/PageHeader";
import { ToolsGrid } from "@/components/ToolsGrid";
import { getTools } from "@/lib/catalog";
import type { ToolCategory } from "@/lib/content/types";
import { routes } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Nos outils : IA, automatisation, web et marketing",
  description: "Les technologies utilisées par ACP : OpenAI, Claude, Make, n8n, WordPress, Supabase, Stripe, Google Workspace et d'autres outils marketing et analytics.",
  path: routes.tools,
});

const order: ToolCategory[] = ["Intelligence artificielle", "Automatisation", "Création web", "Développement", "Marketing", "Analyse et performance", "CRM et communication"];

export default async function ToolsPage() {
  const publishedTools = await getTools();
  const groups = order.map((c) => ({ c, tools: publishedTools.filter((t) => t.category === c) })).filter((g) => g.tools.length);
  return (
    <>
      <PageHeader title="Nos outils" intro="Nous choisissons chaque technologie pour sa fiabilité, sa sécurité et son coût, puis nous la connectons à vos outils existants." crumbs={[{ name: "Outils", path: routes.tools }]} />
      <section className="bg-brume py-20 sm:py-28">
        <div className="shell space-y-16">
          {groups.map((g) => (
            <div key={g.c}>
              <h2 className="mb-6 text-2xl font-semibold tracking-tight">{g.c}</h2>
              <ToolsGrid tools={g.tools} detailed />
            </div>
          ))}
        </div>
      </section>
      <CtaBand ctaId="outils" />
    </>
  );
}
