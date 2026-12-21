import type { Tool } from "@/lib/content/types";

/** Grille d'outils. Sans logo téléversé, l'outil s'affiche en monogramme typographique. */
export function ToolsGrid({ tools, detailed = false }: { tools: Tool[]; detailed?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-trait bg-trait sm:grid-cols-3 lg:grid-cols-4">
      {tools.map((t) => (
        <li key={t.slug} className="flex flex-col bg-white p-6 sm:p-7">
          <div className="flex h-10 items-center">
            {t.logo ? (
              <img src={t.logo} alt={`Logo ${t.name}`} className="h-8 w-auto" loading="lazy" />
            ) : (
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-brume text-sm font-bold tracking-tight">
                {t.name.slice(0, 2)}
              </span>
            )}
          </div>
          <p className="mt-5 font-semibold">{t.name}</p>
          <p className="text-sm text-ardoise">{t.category}</p>
          {detailed && (
            <>
              <p className="mt-4 text-[0.95rem]">{t.description}</p>
              <p className="mt-2 text-[0.95rem] text-ardoise">Chez ACP : {t.usage}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
