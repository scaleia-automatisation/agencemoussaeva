"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { envoyerDevis, estimerDevis, type DevisResultat } from "@/app/actions/devis";
import { ChampsTechniques, Champ, ErreursCtx, Liste, Zone } from "@/components/forms/Public";
import { fcfa, montantLigne, type Estimation } from "@/lib/devis/engine";
import { questionsPour, type Question } from "@/lib/devis/questions";
import { routes } from "@/lib/nav";

export interface PrestationUI {
  code: string; nom: string; resume: string;
  unite: string | null;
  options: { code: string; libelle: string; montant: number; type_frais: string }[];
}
export interface GroupeUI { slug: string; titre: string; prestations: PrestationUI[] }

const etapes = ["Votre entreprise", "Vos besoins", "Les précisions", "Budget et calendrier", "Votre estimation"];
const tailles = ["Indépendant", "2 à 10 personnes", "11 à 50 personnes", "51 à 200 personnes", "Plus de 200 personnes"];
const delais = ["Dès que possible", "Moins d'un mois", "1 à 3 mois", "Plus de 3 mois", "Pas de date précise"];
const champsEtape: Record<number, string[]> = { 0: ["entreprise", "nom", "email", "telephone", "pays", "ville", "secteur", "site", "taille"], 1: ["selections", "autre"], 3: ["budget", "delai"] };

type Rep = Record<string, string | string[]>;
interface Etat {
  entreprise: string; nom: string; email: string; telephone: string; pays: string; ville: string; secteur: string; site: string; taille: string;
  choix: string[]; autreCoche: boolean; autre: string;
  reponses: Record<string, Rep>; quantites: Record<string, number>; options: Record<string, string[]>;
  budget: string; delai: string; envoi_email: boolean; conseiller: boolean; consentement_marketing: boolean;
}
const initial: Etat = {
  entreprise: "", nom: "", email: "", telephone: "", pays: "Sénégal", ville: "", secteur: "", site: "", taille: "",
  choix: [], autreCoche: false, autre: "", reponses: {}, quantites: {}, options: {},
  budget: "", delai: "", envoi_email: true, conseiller: false, consentement_marketing: false,
};

function verifier(step: number, e: Etat): Record<string, string> {
  const err: Record<string, string> = {};
  if (step === 0) {
    if (!e.entreprise.trim()) err.entreprise = "Indiquez le nom de l'entreprise";
    if (!e.nom.trim()) err.nom = "Indiquez le nom du responsable";
    if (!/^\S+@\S+\.\S+$/.test(e.email.trim())) err.email = "Adresse email invalide";
    if (!/^\+?[\d\s().-]{8,20}$/.test(e.telephone.trim())) err.telephone = "Numéro invalide (8 chiffres minimum, indicatif accepté)";
    if (!e.pays.trim()) err.pays = "Indiquez le pays";
    if (!e.ville.trim()) err.ville = "Indiquez la ville";
    if (!e.secteur.trim()) err.secteur = "Indiquez votre secteur d'activité";
    if (!e.taille) err.taille = "Choisissez la taille de l'entreprise";
  }
  if (step === 1 && e.choix.length === 0 && !(e.autreCoche && e.autre.trim())) err.selections = "Choisissez au moins une prestation ou décrivez votre besoin";
  if (step === 3) {
    if (!e.budget) err.budget = "Choisissez une fourchette de budget";
    if (!e.delai) err.delai = "Choisissez un délai";
  }
  return err;
}

function QuestionChamp({ q, code, valeur, set }: { q: Question; code: string; valeur: string | string[] | undefined; set: (v: string | string[]) => void }) {
  const nom = `q.${code}.${q.id}`;
  if (q.type === "multi") {
    const v = Array.isArray(valeur) ? valeur : [];
    return (
      <fieldset>
        <legend className="font-semibold">{q.label} <span className="font-normal text-ardoise">(facultatif)</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {q.options.map((o) => (
            <label key={o} className="flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-encre/20 bg-white px-3.5 py-2 text-[0.95rem] has-[:checked]:border-nuit has-[:checked]:bg-brume">
              <input type="checkbox" checked={v.includes(o)} onChange={(ev) => set(ev.target.checked ? [...v, o] : v.filter((x) => x !== o))} className="accent-[var(--color-bleu)]" />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  const s = typeof valeur === "string" ? valeur : "";
  if (q.type === "select") return <Liste nom={nom} label={q.label} options={q.options} valeur={s} onChange={set} />;
  if (q.type === "textarea") return <Zone nom={nom} label={q.label} lignes={3} valeur={s} onChange={set} />;
  return <Champ nom={nom} label={q.label} type={q.type === "number" ? "number" : "text"} inputMode={q.type === "number" ? "numeric" : undefined} aide={"hint" in q ? q.hint : undefined} valeur={s} onChange={set} />;
}

export function QuoteConfigurator({ groupes, fourchettes, whatsapp }: { groupes: GroupeUI[]; fourchettes: string[]; whatsapp: string | null }) {
  const [step, setStep] = useState(0);
  const [e, setE] = useState<Etat>(initial);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [apercu, setApercu] = useState<Estimation | null>(null);
  const [calcul, startCalcul] = useTransition();
  const [state, action] = useActionState<DevisResultat | undefined, FormData>(envoyerDevis, undefined);
  const [pending, start] = useTransition();
  const titre = useRef<HTMLHeadingElement>(null);
  const tous = groupes.flatMap((g) => g.prestations);
  const choisies = tous.filter((p) => e.choix.includes(p.code));
  const maj = <K extends keyof Etat>(k: K, v: Etat[K]) => setE((x) => ({ ...x, [k]: v }));

  const selections = () => choisies.map((p) => ({
    code: p.code,
    ...(p.unite ? { quantite: Math.max(1, Math.round(e.quantites[p.code] ?? 1)) } : {}),
    options: e.options[p.code] ?? [],
    reponses: e.reponses[p.code] ?? {},
  }));

  useEffect(() => {
    if (step !== 4) return;
    startCalcul(async () => setApercu(await estimerDevis(selections())));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Erreurs renvoyées par le serveur : revenir à l'étape concernée.
  useEffect(() => {
    const fe = state?.fieldErrors;
    if (!fe) return;
    setErreurs(fe);
    const cible = Object.entries(champsEtape).find(([, champs]) => champs.some((c) => fe[c]));
    if (cible) setStep(Number(cible[0]));
  }, [state]);

  useEffect(() => { titre.current?.focus(); }, [step]);

  const suivant = () => {
    const err = verifier(step, e);
    setErreurs(err);
    if (Object.keys(err).length === 0) setStep((s) => Math.min(4, step === 1 && choisies.length === 0 ? 3 : s + 1));
  };
  const precedent = () => { setErreurs({}); setStep((s) => Math.max(0, step === 3 && choisies.length === 0 ? 1 : s - 1)); };

  const envoyer = (form: HTMLFormElement) => {
    const fd = new FormData();
    for (const k of ["site_web_confirmation", "_debut", "_acquisition"]) fd.set(k, String(new FormData(form).get(k) ?? ""));
    fd.set("donnees", JSON.stringify({
      entreprise: e.entreprise, nom: e.nom, email: e.email, telephone: e.telephone, pays: e.pays, ville: e.ville, secteur: e.secteur, site: e.site, taille: e.taille,
      selections: selections(), autre: e.autreCoche ? e.autre : "", budget: e.budget, delai: e.delai,
      envoi_email: e.envoi_email, conseiller: e.conseiller, consentement_marketing: e.consentement_marketing,
    }));
    start(() => action(fd));
  };

  if (state?.ok && state.reference) {
    const texte = `Bonjour ACP, je viens de faire une demande de devis (référence ${state.reference}). Pouvons-nous en parler ?`;
    const wa = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(texte)}` : null;
    const partage = `https://wa.me/?text=${encodeURIComponent(`Ma demande de devis ACP : référence ${state.reference}`)}`;
    return (
      <div role="status" className="card-pop p-7 sm:p-10">
        <p className="text-sm font-semibold text-ardoise">Demande enregistrée</p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight">Référence {state.reference}</p>
        <p className="mt-4 max-w-2xl text-ardoise">
          Votre proposition estimative est prête. Un conseiller ACP la vérifie, chiffre les éléments à confirmer et vous envoie le devis définitif{e.envoi_email ? " par email" : ""}. Rien n'est engagé à ce stade.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {state.pdf && <a href={state.pdf} className="btn btn-primary" data-event="cta_click" data-cta="devis_pdf">Télécharger le PDF</a>}
          <Link href={routes.booking} className="btn btn-light" data-event="cta_click" data-cta="devis_conseiller">Échanger avec un conseiller</Link>
          <a href={wa ?? partage} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-event="cta_click" data-cta="devis_whatsapp">
            {wa ? "Écrire à ACP sur WhatsApp" : "Partager la référence sur WhatsApp"}
          </a>
        </div>
        {state.pdf && <p className="mt-4 text-sm text-ardoise">Le lien de téléchargement reste valable une heure.</p>}
      </div>
    );
  }

  return (
    <ErreursCtx value={erreurs}>
      <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (step < 4) suivant(); else envoyer(ev.currentTarget); }} className="card-pop relative p-6 sm:p-10" data-form="devis">
        <ChampsTechniques />
        <ol className="flex flex-wrap gap-2" aria-label="Étapes du devis">
          {etapes.map((t, i) => (
            <li key={t} aria-current={i === step ? "step" : undefined} className={`flex items-center gap-2 rounded-full border-[1.5px] px-3 py-1.5 text-sm ${i === step ? "border-nuit bg-nuit text-white" : i < step ? "border-nuit/30 bg-brume" : "border-encre/15 text-ardoise"}`}>
              <span className="font-bold tabular-nums">{i + 1}</span><span className={i === step ? "" : "hidden sm:inline"}>{t}</span>
            </li>
          ))}
        </ol>

        <h2 ref={titre} tabIndex={-1} className="mt-8 font-[family-name:var(--font-display)] text-[1.75rem] font-extrabold tracking-tight outline-none">{etapes[step]}</h2>

        {step === 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Champ nom="entreprise" label="Nom de l'entreprise" requis autoComplete="organization" valeur={e.entreprise} onChange={(v) => maj("entreprise", v)} />
            <Champ nom="nom" label="Nom et prénom du responsable" requis autoComplete="name" valeur={e.nom} onChange={(v) => maj("nom", v)} />
            <Champ nom="email" label="Email professionnel" type="email" requis autoComplete="email" inputMode="email" valeur={e.email} onChange={(v) => maj("email", v)} />
            <Champ nom="telephone" label="Téléphone ou WhatsApp" type="tel" requis autoComplete="tel" inputMode="tel" aide="Avec l'indicatif, ex. +221 77 000 00 00" valeur={e.telephone} onChange={(v) => maj("telephone", v)} />
            <Champ nom="pays" label="Pays" requis autoComplete="country-name" valeur={e.pays} onChange={(v) => maj("pays", v)} />
            <Champ nom="ville" label="Ville" requis autoComplete="address-level2" valeur={e.ville} onChange={(v) => maj("ville", v)} />
            <Champ nom="secteur" label="Secteur d'activité" requis valeur={e.secteur} onChange={(v) => maj("secteur", v)} />
            <Champ nom="site" label="Site internet" type="url" inputMode="url" autoComplete="url" valeur={e.site} onChange={(v) => maj("site", v)} />
            <Liste nom="taille" label="Taille de l'entreprise" requis options={tailles} valeur={e.taille} onChange={(v) => maj("taille", v)} />
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 space-y-8">
            <p className="text-ardoise">Cochez une ou plusieurs prestations, dans un ou plusieurs pôles.</p>
            {groupes.map((g) => (
              <fieldset key={g.slug}>
                <legend className="font-[family-name:var(--font-display)] text-lg font-bold">{g.titre}</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {g.prestations.map((p) => (
                    <label key={p.code} className="flex cursor-pointer gap-3 rounded-2xl border-[1.5px] border-encre/15 bg-brume p-4 transition-colors has-[:checked]:border-nuit has-[:checked]:bg-white has-[:checked]:shadow-[3px_3px_0_var(--color-nuit)]">
                      <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-bleu)]" checked={e.choix.includes(p.code)}
                        onChange={(ev) => maj("choix", ev.target.checked ? [...e.choix, p.code] : e.choix.filter((c) => c !== p.code))} />
                      <span><span className="block font-semibold">{p.nom}</span><span className="block text-sm text-ardoise">{p.resume}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div>
              <label className="flex cursor-pointer items-center gap-3 font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-bleu)]" checked={e.autreCoche} onChange={(ev) => maj("autreCoche", ev.target.checked)} />
                Autre besoin
              </label>
              {e.autreCoche && <div className="mt-3"><Zone nom="autre" label="Décrivez votre besoin" lignes={3} valeur={e.autre} onChange={(v) => maj("autre", v)} /></div>}
            </div>
            {erreurs.selections && <p role="alert" className="text-sm font-medium text-red-700">{erreurs.selections}</p>}
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 space-y-6">
            <p className="text-ardoise">Ces précisions sont facultatives, mais elles rendent l'estimation plus juste.</p>
            {choisies.map((p) => (
              <section key={p.code} className="rounded-2xl border-[1.5px] border-encre/15 p-5 sm:p-6" aria-labelledby={`pr-${p.code}`}>
                <h3 id={`pr-${p.code}`} className="text-xl font-bold">{p.nom}</h3>
                <div className="mt-4 grid gap-5">
                  {p.unite && (
                    <Champ nom={`qte.${p.code}`} label={`Quantité (${p.unite}s)`} type="number" inputMode="numeric" valeur={String(e.quantites[p.code] ?? 1)}
                      onChange={(v) => maj("quantites", { ...e.quantites, [p.code]: Number(v) || 1 })} />
                  )}
                  {p.options.length > 0 && (
                    <fieldset>
                      <legend className="font-semibold">Options</legend>
                      <div className="mt-2 grid gap-2">
                        {p.options.map((o) => {
                          const sel = e.options[p.code] ?? [];
                          return (
                            <label key={o.code} className="flex items-center gap-3">
                              <input type="checkbox" className="h-5 w-5 accent-[var(--color-bleu)]" checked={sel.includes(o.code)}
                                onChange={(ev) => maj("options", { ...e.options, [p.code]: ev.target.checked ? [...sel, o.code] : sel.filter((x) => x !== o.code) })} />
                              <span>{o.libelle} <span className="text-ardoise">({fcfa(o.montant)}{o.type_frais === "mensuel" ? " /mois" : ""})</span></span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}
                  {questionsPour(p.code).map((q) => (
                    <QuestionChamp key={q.id} q={q} code={p.code} valeur={e.reponses[p.code]?.[q.id]}
                      set={(v) => maj("reponses", { ...e.reponses, [p.code]: { ...(e.reponses[p.code] ?? {}), [q.id]: v } })} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Liste nom="budget" label="Budget envisagé" requis options={fourchettes} valeur={e.budget} onChange={(v) => maj("budget", v)} />
            <Liste nom="delai" label="Délai souhaité" requis options={delais} valeur={e.delai} onChange={(v) => maj("delai", v)} />
          </div>
        )}

        {step === 4 && (
          <div className="mt-6 space-y-8">
            <dl className="grid gap-4 rounded-2xl bg-brume p-5 sm:grid-cols-2 sm:p-6">
              <div><dt className="text-sm text-ardoise">Entreprise</dt><dd className="font-semibold">{e.entreprise}, {e.ville} ({e.pays})</dd></div>
              <div><dt className="text-sm text-ardoise">Contact</dt><dd className="font-semibold">{e.nom}, {e.email}</dd></div>
              <div><dt className="text-sm text-ardoise">Budget envisagé</dt><dd className="font-semibold">{e.budget}</dd></div>
              <div><dt className="text-sm text-ardoise">Délai souhaité</dt><dd className="font-semibold">{e.delai}</dd></div>
            </dl>

            <div aria-live="polite" aria-busy={calcul}>
              <h3 className="text-xl font-bold">Estimation</h3>
              {calcul || !apercu ? (
                <p className="mt-3 text-ardoise">Calcul en cours…</p>
              ) : (
                <>
                  <ul className="mt-3 divide-y divide-trait border-y border-trait">
                    {apercu.lignes.map((l, i) => (
                      <li key={i} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-6">
                        <span>{l.libelle}{l.quantite > 1 ? ` (× ${l.quantite})` : ""}</span>
                        <span className="shrink-0 font-semibold">
                          {l.chiffree ? `${l.minimum ? "À partir de " : ""}${fcfa(montantLigne(l))}${l.type_frais === "mensuel" ? " /mois" : ""}` : "Sur devis"}
                        </span>
                      </li>
                    ))}
                    {e.autreCoche && e.autre.trim() && <li className="flex justify-between gap-6 py-3"><span>Autre besoin</span><span className="font-semibold">Sur devis</span></li>}
                  </ul>
                  {apercu.lignes.some((l) => l.chiffree) && (
                    <div className="mt-4 space-y-1 text-right">
                      <p className="text-lg font-bold">Mise en place : {fcfa(apercu.total_unique)}</p>
                      {apercu.total_mensuel > 0 && <p className="font-semibold">Mensuel : {fcfa(apercu.total_mensuel)} /mois</p>}
                    </div>
                  )}
                  {(apercu.hypotheses.length > 0 || apercu.a_confirmer.length > 0) && (
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      {apercu.hypotheses.length > 0 && <div><p className="font-semibold">Hypothèses</p><ul className="mt-2 list-disc space-y-1 pl-5 text-ardoise">{apercu.hypotheses.map((h) => <li key={h}>{h}</li>)}</ul></div>}
                      {apercu.a_confirmer.length > 0 && <div><p className="font-semibold">À confirmer avec un conseiller</p><ul className="mt-2 list-disc space-y-1 pl-5 text-ardoise">{apercu.a_confirmer.map((h) => <li key={h}>{h}</li>)}</ul></div>}
                    </div>
                  )}
                </>
              )}
              <p className="mt-6 rounded-2xl border-[1.5px] border-dashed border-encre/25 p-4 text-sm text-ardoise">
                Cette estimation est indicative et ne constitue pas un engagement contractuel. Le devis définitif est établi et validé par un conseiller ACP.
              </p>
            </div>

            <fieldset className="space-y-3">
              <legend className="font-semibold">Pour la suite</legend>
              <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-bleu)]" checked={e.envoi_email} onChange={(ev) => maj("envoi_email", ev.target.checked)} />Recevoir le devis validé par email</label>
              <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-bleu)]" checked={e.conseiller} onChange={(ev) => maj("conseiller", ev.target.checked)} />Être rappelé par un conseiller</label>
              <label className="flex items-start gap-3 text-ardoise"><input type="checkbox" className="mt-1 h-5 w-5 accent-[var(--color-bleu)]" checked={e.consentement_marketing} onChange={(ev) => maj("consentement_marketing", ev.target.checked)} />J'accepte de recevoir des conseils et actualités d'ACP par email. Désinscription possible à tout moment.</label>
            </fieldset>
          </div>
        )}

        {state?.error && !state.fieldErrors && <p role="alert" className="mt-6 text-sm font-medium text-red-700">{state.error}</p>}
        {Object.keys(erreurs).length > 0 && step !== 1 && <p role="alert" className="mt-6 text-sm font-medium text-red-700">Certains champs sont à corriger.</p>}

        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step > 0 ? <button type="button" onClick={precedent} className="btn btn-ghost">Étape précédente</button> : <span />}
          <button type="submit" className="btn btn-primary" disabled={pending || (step === 4 && calcul)} data-event={step === 4 ? "form_submit" : undefined} data-form-id="devis">
            {step < 4 ? "Continuer" : pending ? "Envoi en cours…" : "Envoyer ma demande"}
          </button>
        </div>
        <p className="mt-4 text-sm text-ardoise">Vos données servent uniquement à préparer votre devis. Voir notre <a href="/politique-de-confidentialite" className="link">politique de confidentialité</a>.</p>
      </form>
    </ErreursCtx>
  );
}
