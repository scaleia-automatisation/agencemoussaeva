"use client";

import { useMemo, useState } from "react";
import type { Project, ProjectCategory } from "@/lib/content/types";

export const projectCategories: { id: ProjectCategory; label: string }[] = [
  { id: "automatisation", label: "Automatisation" },
  { id: "ia", label: "IA" },
  { id: "sites-web", label: "Sites web" },
  { id: "e-commerce", label: "E-commerce" },
  { id: "applications-mobiles", label: "Applications mobiles" },
  { id: "saas", label: "SaaS" },
  { id: "marketing-digital", label: "Marketing digital" },
  { id: "identite-visuelle", label: "Identité visuelle" },
];

export function ProjectsGallery({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");
  const available = useMemo(() => projectCategories.filter((c) => projects.some((p) => p.categories.includes(c.id))), [projects]);
  const visible = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter));

  if (projects.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-dashed border-encre/20 p-8 sm:p-12">
        <p className="text-xl font-semibold tracking-tight">Nos premières études de cas sont en cours de rédaction.</p>
        <p className="measure mt-3 text-ardoise">
          Nous ne publions une réalisation qu'avec l'accord écrit du client, et uniquement des résultats vérifiés. Vous souhaitez voir des exemples adaptés à votre secteur ? Demandez-les lors d'un appel découverte.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div role="group" aria-label="Filtrer les projets" className="flex flex-wrap gap-2">
        {[{ id: "all" as const, label: "Tous" }, ...available].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${filter === c.id ? "bg-encre text-white" : "border border-trait bg-white hover:border-encre/40"}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {visible.map((p) => (
          <li key={p.slug} className="overflow-hidden rounded-[1.75rem] border border-trait bg-white">
            <div className="aspect-[16/10] bg-brume">
              {p.image && <img src={p.image} alt={`Projet ${p.name}`} loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <div className="p-7">
              <p className="text-sm text-ardoise">{p.sector}</p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">{p.name}</h3>
              <p className="mt-3 text-ardoise">{p.summary}</p>
              <dl className="mt-5 space-y-3 text-[0.95rem]">
                <div><dt className="font-semibold">Problématique</dt><dd className="text-ardoise">{p.problem}</dd></div>
                <div><dt className="font-semibold">Solution apportée</dt><dd className="text-ardoise">{p.solution}</dd></div>
                {p.verifiedResults.length > 0 && (
                  <div><dt className="font-semibold">Résultats vérifiés</dt><dd className="text-ardoise">{p.verifiedResults.join(" ; ")}</dd></div>
                )}
              </dl>
              {p.technologies.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">{p.technologies.map((t) => <li key={t} className="rounded-full bg-brume px-3 py-1 text-xs">{t}</li>)}</ul>
              )}
              {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="link mt-5 inline-block font-semibold text-bleu">Voir le projet</a>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
