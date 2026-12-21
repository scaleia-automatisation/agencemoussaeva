"use client";

import { useActionState, useTransition } from "react";
import { envoyerContact } from "@/app/actions/contact";
import { ChampsTechniques, Champ, ConsentementMarketing, ErreursCtx, Liste, Zone } from "@/components/forms/Public";

const sujets = ["Demande d'information", "Projet de site ou d'application", "Marketing et visibilité", "Automatisation et IA", "Partenariat", "Autre"];
const canaux = [
  { v: "email", l: "Par email" },
  { v: "whatsapp", l: "Par WhatsApp" },
  { v: "appel", l: "Par un appel découverte" },
];

export function ContactForm() {
  const [state, action] = useActionState(envoyerContact, undefined);
  const [pending, start] = useTransition();

  if (state?.ok) {
    return (
      <div role="status" className="card-pop p-8 sm:p-10">
        <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">Message bien reçu.</p>
        <p className="mt-3 text-ardoise">Un conseiller ACP vous répond par le canal choisi, en général sous un jour ouvré.</p>
      </div>
    );
  }

  return (
    <ErreursCtx value={state?.fieldErrors ?? {}}>
      <form
        noValidate
        className="card-pop relative grid gap-5 p-6 sm:grid-cols-2 sm:p-10"
        onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(() => action(fd)); }}
        data-form="contact"
      >
        <Champ nom="nom" label="Nom" requis autoComplete="name" />
        <Champ nom="entreprise" label="Entreprise" autoComplete="organization" />
        <Champ nom="email" label="Email" type="email" requis autoComplete="email" inputMode="email" />
        <Champ nom="telephone" label="Téléphone ou WhatsApp" type="tel" autoComplete="tel" inputMode="tel" aide="Avec l'indicatif, ex. +221 77 000 00 00" />
        <div className="sm:col-span-2"><Liste nom="sujet" label="Sujet" options={sujets} requis /></div>
        <div className="sm:col-span-2"><Zone nom="message" label="Message" requis lignes={6} /></div>
        <fieldset className="sm:col-span-2">
          <legend className="font-semibold">Comment préférez-vous être recontacté ? <span className="text-bleu">*</span></legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {canaux.map((c, i) => (
              <label key={c.v} className="flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-encre/20 bg-white px-4 py-2.5 has-[:checked]:border-nuit has-[:checked]:shadow-[3px_3px_0_var(--color-nuit)]">
                <input type="radio" name="canal" value={c.v} defaultChecked={i === 0} className="accent-[var(--color-bleu)]" />
                {c.l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2"><ConsentementMarketing /></div>
        <ChampsTechniques />
        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ardoise">Vos données servent uniquement à répondre à votre demande. Voir notre <a href="/politique-de-confidentialite" className="link">politique de confidentialité</a>.</p>
          <button type="submit" className="btn btn-primary shrink-0" disabled={pending} data-event="form_submit" data-form-id="contact">
            {pending ? "Envoi en cours…" : "Envoyer le message"}
          </button>
        </div>
        {state?.error && <p role="alert" className="text-sm font-medium text-red-700 sm:col-span-2">{state.error}</p>}
      </form>
    </ErreursCtx>
  );
}
