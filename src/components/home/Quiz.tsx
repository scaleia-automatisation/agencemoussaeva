"use client";

import Link from "next/link";
import { useState } from "react";
import { routes } from "@/lib/nav";

type Slug =
  | "acquisition-developpement-commercial"
  | "communication-digitale-visibilite"
  | "creation-web-solutions-digitales"
  | "automatisation-intelligence-artificielle"
  | "conseil-transformation-entreprises";

const questions: { q: string; options: { label: string; points: Slug }[] }[] = [
  {
    q: "Quel est votre objectif principal pour les six prochains mois ?",
    options: [
      { label: "Trouver plus de clients", points: "acquisition-developpement-commercial" },
      { label: "Être plus visible et reconnu", points: "communication-digitale-visibilite" },
      { label: "Lancer ou refaire mon site, ma boutique ou mon application", points: "creation-web-solutions-digitales" },
      { label: "Gagner du temps au quotidien", points: "automatisation-intelligence-artificielle" },
      { label: "Mieux organiser mon entreprise", points: "conseil-transformation-entreprises" },
    ],
  },
  {
    q: "Où en est votre présence en ligne aujourd'hui ?",
    options: [
      { label: "Je n'ai pas encore de site", points: "creation-web-solutions-digitales" },
      { label: "J'ai un site, mais il m'apporte peu de demandes", points: "acquisition-developpement-commercial" },
      { label: "Mes réseaux sociaux sont peu actifs", points: "communication-digitale-visibilite" },
      { label: "Elle est en place, c'est l'organisation qui bloque", points: "conseil-transformation-entreprises" },
    ],
  },
  {
    q: "Qu'est-ce qui vous prend le plus de temps chaque semaine ?",
    options: [
      { label: "Répondre aux mêmes questions des clients", points: "automatisation-intelligence-artificielle" },
      { label: "Relancer les prospects", points: "acquisition-developpement-commercial" },
      { label: "Produire du contenu", points: "communication-digitale-visibilite" },
      { label: "Les tâches administratives et la saisie", points: "automatisation-intelligence-artificielle" },
    ],
  },
];

export type QuizService = { slug: string; navLabel: string; intro: string };

/** Trois questions pour orienter le visiteur vers le service le plus utile. Aucune donnée n'est envoyée. */
export function Quiz({ services }: { services: QuizService[] }) {
  const [answers, setAnswers] = useState<Slug[]>([]);
  const step = answers.length;
  const done = step === questions.length;

  let result: QuizService | undefined;
  if (done) {
    const score = new Map<Slug, number>();
    answers.forEach((a, i) => score.set(a, (score.get(a) ?? 0) + (i === 0 ? 1.5 : 1)));
    const best = [...score.entries()].sort((a, b) => b[1] - a[1])[0][0];
    result = services.find((s) => s.slug === best) ?? services[0];
  }

  return (
    <div className="card-pop relative p-6 sm:p-10" aria-live="polite">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-ardoise">{done ? "Votre point de départ" : `Question ${step + 1} sur ${questions.length}`}</p>
        <div className="flex gap-1.5" aria-hidden="true">
          {questions.map((_, i) => (
            <span key={i} className={`h-2 w-8 rounded-full ${i < step ? "bg-bleu" : i === step && !done ? "bg-signal" : "bg-trait"}`} />
          ))}
        </div>
      </div>

      {!done && (
        <fieldset className="mt-6">
          <legend className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-[1.75rem]">{questions[step].q}</legend>
          <div className="mt-6 grid gap-3">
            {questions[step].options.map((o) => (
              <button
                key={o.label}
                type="button"
                onClick={() => setAnswers((a) => [...a, o.points])}
                className="rounded-2xl border-[1.5px] border-encre/15 bg-brume px-5 py-4 text-left font-medium transition-[border-color,background-color] hover:border-nuit hover:bg-white"
              >
                {o.label}
              </button>
            ))}
          </div>
          {step > 0 && (
            <button type="button" onClick={() => setAnswers((a) => a.slice(0, -1))} className="link mt-5 text-sm text-ardoise">
              Revenir à la question précédente
            </button>
          )}
        </fieldset>
      )}

      {done && result && (
        <div className="mt-6">
          <p className="font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-tight tracking-tight">{result.navLabel}</p>
          <p className="mt-3 text-ardoise">{result.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={routes.service(result.slug)} className="btn btn-primary" data-event="cta_click" data-cta="quiz_service">Voir ce service</Link>
            <Link href={routes.audit} className="btn btn-light" data-event="cta_click" data-cta="quiz_audit">Faire l'audit complet</Link>
          </div>
          <button type="button" onClick={() => setAnswers([])} className="link mt-5 text-sm text-ardoise">Recommencer</button>
        </div>
      )}
    </div>
  );
}
