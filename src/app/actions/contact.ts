"use server";

import { z } from "zod";
import {
  controlerRobot, verifierQuota, email, enregistrerConsentement, enregistrerProspect, erreursChamps, journaliserFormulaire, lireAcquisition, requis, telephone, txt, type FormState,
} from "@/lib/forms/server";

const sujets = ["Demande d'information", "Projet de site ou d'application", "Marketing et visibilité", "Automatisation et IA", "Partenariat", "Autre"] as const;
const canaux = ["email", "whatsapp", "appel"] as const;

const schema = z.object({
  nom: requis(120, "Indiquez votre nom"),
  entreprise: txt(160),
  email,
  telephone,
  sujet: z.enum(sujets, { message: "Choisissez un sujet" }),
  message: requis(4000, "Écrivez votre message").min(10, "Votre message est un peu court (10 caractères minimum)"),
  canal: z.enum(canaux, { message: "Choisissez comment être recontacté" }),
  consentement_marketing: z.literal("on").optional(),
}).refine((d) => d.canal === "email" || d.telephone !== "", { message: "Un numéro est nécessaire pour être recontacté par WhatsApp ou par téléphone", path: ["telephone"] });

export async function envoyerContact(_: FormState | undefined, fd: FormData): Promise<FormState> {
  const robot = controlerRobot(fd);
  if (robot) return { error: robot };
  const p = schema.safeParse(Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("_") && k !== "site_web_confirmation")));
  if (!p.success) return erreursChamps(p.error);
  const quota = await verifierQuota("contact");
  if (quota) return { error: quota };
  const d = p.data;
  const acquisition = lireAcquisition(fd);
  try {
    const prospect = await enregistrerProspect({
      nom_contact: d.nom, email: d.email, telephone: d.telephone || null,
      entreprise: d.entreprise ? { nom: d.entreprise } : null,
      formulaire_id: "contact", consentement_marketing: Boolean(d.consentement_marketing), acquisition,
    });
    await journaliserFormulaire(prospect.id, "contact", d.message, { sujet: d.sujet, canal_prefere: d.canal, page: acquisition.page });
    if (d.consentement_marketing) await enregistrerConsentement(prospect.id, d.email, true, "contact");
    return { ok: true };
  } catch (e) {
    console.error("[contact]", e);
    return { error: "Votre message n'a pas pu être enregistré. Réessayez ou écrivez-nous directement par email ou WhatsApp." };
  }
}
