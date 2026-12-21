"use client";

import { createContext, use, useEffect, useState } from "react";

/** Briques des formulaires publics : champs accessibles, erreurs reliées, champs anti-spam. */

export const ErreursCtx = createContext<Record<string, string>>({});

const champ = "mt-2 w-full rounded-2xl border-[1.5px] border-encre/20 bg-white px-4 py-3 text-base text-encre outline-none transition-[border-color,box-shadow] placeholder:text-ardoise/60 focus:border-nuit focus:shadow-[3px_3px_0_var(--color-nuit)] aria-[invalid=true]:border-red-600";

function Libelle({ id, label, requis, aide }: { id: string; label: string; requis?: boolean; aide?: string }) {
  return (
    <>
      <label htmlFor={id} className="block font-semibold">
        {label}
        {requis ? <span className="text-bleu"> *</span> : <span className="font-normal text-ardoise"> (facultatif)</span>}
      </label>
      {aide && <p id={`${id}-aide`} className="mt-1 text-sm text-ardoise">{aide}</p>}
    </>
  );
}

function Erreur({ id, nom }: { id: string; nom: string }) {
  const e = use(ErreursCtx)[nom];
  return e ? <p id={`${id}-err`} className="mt-1.5 text-sm font-medium text-red-700">{e}</p> : null;
}

const desc = (id: string, aide?: string, err?: string) => [aide && `${id}-aide`, err && `${id}-err`].filter(Boolean).join(" ") || undefined;

export function Champ({ nom, label, type = "text", requis, aide, autoComplete, valeur, onChange, inputMode }: {
  nom: string; label: string; type?: string; requis?: boolean; aide?: string; autoComplete?: string; valeur?: string; onChange?: (v: string) => void; inputMode?: "text" | "email" | "tel" | "numeric" | "url";
}) {
  const id = `c-${nom.replace(/\W/g, "-")}`;
  const err = use(ErreursCtx)[nom];
  return (
    <div>
      <Libelle id={id} label={label} requis={requis} aide={aide} />
      <input id={id} name={nom} type={type} required={requis} autoComplete={autoComplete} inputMode={inputMode} aria-invalid={err ? true : undefined} aria-describedby={desc(id, aide, err)} className={champ}
        {...(onChange ? { value: valeur ?? "", onChange: (e) => onChange(e.target.value) } : { defaultValue: valeur })} />
      <Erreur id={id} nom={nom} />
    </div>
  );
}

export function Zone({ nom, label, requis, aide, lignes = 5, valeur, onChange }: { nom: string; label: string; requis?: boolean; aide?: string; lignes?: number; valeur?: string; onChange?: (v: string) => void }) {
  const id = `c-${nom.replace(/\W/g, "-")}`;
  const err = use(ErreursCtx)[nom];
  return (
    <div>
      <Libelle id={id} label={label} requis={requis} aide={aide} />
      <textarea id={id} name={nom} rows={lignes} required={requis} aria-invalid={err ? true : undefined} aria-describedby={desc(id, aide, err)} className={champ}
        {...(onChange ? { value: valeur ?? "", onChange: (e) => onChange(e.target.value) } : { defaultValue: valeur })} />
      <Erreur id={id} nom={nom} />
    </div>
  );
}

export function Liste({ nom, label, options, requis, valeur, onChange }: { nom: string; label: string; options: string[]; requis?: boolean; valeur?: string; onChange?: (v: string) => void }) {
  const id = `c-${nom.replace(/\W/g, "-")}`;
  const err = use(ErreursCtx)[nom];
  return (
    <div>
      <Libelle id={id} label={label} requis={requis} />
      <select id={id} name={nom} required={requis} aria-invalid={err ? true : undefined} aria-describedby={desc(id, undefined, err)} className={champ}
        {...(onChange ? { value: valeur ?? "", onChange: (e) => onChange(e.target.value) } : { defaultValue: valeur ?? "" })}>
        <option value="">Choisir…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <Erreur id={id} nom={nom} />
    </div>
  );
}

/** Champ piège (invisible pour les humains), horodatage de début et contexte d'acquisition. */
export function ChampsTechniques() {
  const [debut, setDebut] = useState("");
  const [acq, setAcq] = useState("{}");
  useEffect(() => {
    setDebut(String(Date.now()));
    const params = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) { const v = params.get(k); if (v) utm[k] = v; }
    let first = utm;
    try {
      const saved = sessionStorage.getItem("acp_utm");
      if (Object.keys(utm).length) sessionStorage.setItem("acp_utm", JSON.stringify(utm));
      else if (saved) first = JSON.parse(saved);
    } catch { /* stockage indisponible */ }
    const ref = document.referrer ? new URL(document.referrer).hostname : "";
    const source = ref && ref !== window.location.hostname ? ref : "direct";
    setAcq(JSON.stringify({ page: window.location.pathname, source, utm: first }));
  }, []);
  return (
    <>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="site_web_confirmation">Ne pas remplir ce champ</label>
        <input id="site_web_confirmation" name="site_web_confirmation" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="_debut" value={debut} />
      <input type="hidden" name="_acquisition" value={acq} />
    </>
  );
}

export function ConsentementMarketing() {
  return (
    <label className="flex items-start gap-3 text-[0.95rem] text-ardoise">
      <input type="checkbox" name="consentement_marketing" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-bleu)]" />
      <span>J'accepte de recevoir des conseils et actualités d'ACP par email. Désinscription possible à tout moment.</span>
    </label>
  );
}
