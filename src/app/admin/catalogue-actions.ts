"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/app/admin/actions";
import { requireRole } from "@/lib/admin/auth";
import { CATALOG_TAG } from "@/lib/catalog";

const EDITION = ["admin", "editeur"] as const;

// ───────── utilitaires de formulaire ─────────
const txt = (max = 5000) => z.string().trim().max(max);
const req = (max = 300) => z.string().trim().min(1, "Champ obligatoire").max(max);
const optUrl = z.string().trim().max(500).refine((v) => v === "" || /^https:\/\//.test(v), "URL https:// attendue").transform((v) => v || null);
const slug = z.string().trim().max(80).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Lettres minuscules, chiffres et tirets uniquement");
const bool = z.string().optional().transform((v) => v === "on" || v === "true");
const int = z.coerce.number().int().min(0).max(9999).default(0);
const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const pairs = (v: string) => lines(v).map((l) => { const [a, ...b] = l.split("|"); return [a.trim(), b.join("|").trim()] as const; });

function slugify(v: string) {
  return v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " et ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function formErrors(e: z.ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const i of e.issues) fieldErrors[String(i.path[0])] ??= i.message;
  return { error: "Certains champs sont invalides.", fieldErrors };
}
function dbError(e: { message: string; code?: string }): ActionState {
  if (e.code === "23505") return { error: "Cet identifiant (slug ou code) existe déjà." };
  if (/projet_publie_avec_accord/.test(e.message)) return { error: "Un projet ne peut être publié qu'avec l'accord écrit du client." };
  if (/temoignage_consenti/.test(e.message)) return { error: "Un témoignage ne peut être publié qu'avec le consentement de son auteur." };
  if (/tarif_coherent/.test(e.message)) return { error: "Un tarif « sur devis » n'a pas de montant ; un tarif fixe ou « à partir de » en exige un." };
  return { error: "Enregistrement refusé. Vérifiez vos droits." };
}
const form = (f: FormData) => Object.fromEntries([...f.keys()].map((k) => [k, f.getAll(k).length > 1 ? f.getAll(k).map(String) : String(f.get(k))]));
function refresh(...paths: string[]) {
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  paths.forEach((p) => revalidatePath(p));
}

// ───────── Médias ─────────
const signatures: Record<string, (b: Uint8Array) => boolean> = {
  "image/png": (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/webp": (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  "image/avif": (b) => String.fromCharCode(...b.slice(4, 12)).startsWith("ftypavi"),
  "application/pdf": (b) => String.fromCharCode(...b.slice(0, 5)) === "%PDF-",
  "image/svg+xml": () => true,
};
const ext: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif", "application/pdf": "pdf", "image/svg+xml": "svg" };

export async function televerser(fd: FormData): Promise<{ url?: string; error?: string }> {
  const { supabase } = await requireRole([...EDITION]);
  const file = fd.get("fichier");
  const kind = fd.get("type") === "pdf" ? "pdf" : "image";
  if (!(file instanceof File) || file.size === 0) return { error: "Aucun fichier reçu." };
  const max = kind === "pdf" ? 10 : 5;
  if (file.size > max * 1024 * 1024) return { error: `Fichier trop lourd (${max} Mo maximum).` };
  const allowed = kind === "pdf" ? ["application/pdf"] : ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"];
  if (!allowed.includes(file.type)) return { error: "Format non accepté." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!signatures[file.type](bytes)) return { error: "Le contenu du fichier ne correspond pas à son format." };
  if (file.type === "image/svg+xml") {
    const svg = new TextDecoder().decode(bytes);
    if (!/<svg[\s>]/i.test(svg) || /<script|<foreignObject|\son\w+\s*=|javascript:|<iframe|<embed|<object/i.test(svg)) return { error: "SVG refusé : il contient du code actif." };
  }
  const path = `${kind === "pdf" ? "documents" : "images"}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext[file.type]}`;
  const { error } = await supabase.storage.from("medias").upload(path, bytes, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) return { error: "Téléversement refusé." };
  return { url: supabase.storage.from("medias").getPublicUrl(path).data.publicUrl };
}

// ───────── Services ─────────
const serviceSchema = z.object({
  id: z.string().optional(),
  titre: req(120), nav_label: req(80), slug,
  pole: z.enum(["marketing-acquisition", "web-applications", "ia-performance"]),
  seo_titre: req(70), seo_description: req(170),
  intro: req(1500), probleme: req(1500),
  benefices: txt(), livrables: txt(), public_cible: txt(), etapes: txt(), faq: txt(),
  image_url: optUrl, ordre: int, actif: bool,
});

export async function enregistrerService(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = serviceSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const d = p.data;
  const row = {
    titre: d.titre, nav_label: d.nav_label, slug: d.slug || slugify(d.titre), pole: d.pole, seo_titre: d.seo_titre, seo_description: d.seo_description,
    intro: d.intro, probleme: d.probleme, benefices: lines(d.benefices), livrables: lines(d.livrables), public_cible: lines(d.public_cible),
    etapes: pairs(d.etapes).map(([title, text]) => ({ title, text })), faq: pairs(d.faq).map(([q, a]) => ({ q, a })),
    image_url: d.image_url, ordre: d.ordre, actif: d.actif,
  };
  const res = d.id ? await supabase.from("services").update(row).eq("id", d.id).select("id").single() : await supabase.from("services").insert(row).select("id").single();
  if (res.error) return dbError(res.error);
  refresh("/admin/services", "/services");
  if (!d.id) redirect(`/admin/services/${res.data.id}`);
  return { ok: true };
}

// ───────── Prestations ─────────
const prestationSchema = z.object({
  id: z.string().optional(), service_id: z.string().uuid(), nom: req(120), code: slug, resume: req(400), documents: txt(2000), ordre: int, actif: bool,
});
export async function enregistrerPrestation(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = prestationSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const d = p.data;
  const docs = pairs(d.documents).map(([label, url]) => ({ label, url }));
  if (docs.some((x) => !/^https:\/\//.test(x.url))) return { error: "Documents : une ligne par document, « Libellé | https://… »." , fieldErrors: { documents: "Format : Libellé | https://…" } };
  const row = { service_id: d.service_id, nom: d.nom, code: d.code || slugify(d.nom), resume: d.resume, documents: docs, ordre: d.ordre, actif: d.actif };
  const res = d.id ? await supabase.from("prestations").update(row).eq("id", d.id) : await supabase.from("prestations").insert(row);
  if (res.error) return dbError(res.error);
  refresh(`/admin/services/${d.service_id}`);
  return { ok: true };
}

// ───────── Tarifs ─────────
const tarifSchema = z.object({
  id: z.string().optional(), prestation_id: z.string().uuid(), service_id: z.string().uuid(),
  libelle: req(80), mode: z.enum(["devis", "a_partir_de", "fixe"]),
  montant: z.string().trim().transform((v) => (v === "" ? null : Number(v.replace(/\s/g, "")))).refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 1e12), "Montant invalide"),
  type_frais: z.enum(["unique", "installation", "mensuel"]), unite: txt(40).transform((v) => v || null),
  remise_max_pct: z.coerce.number().min(0).max(100).default(0), actif: bool,
}).refine((d) => (d.mode === "devis") === (d.montant === null), { message: "« Sur devis » : laisser vide. Sinon, montant obligatoire.", path: ["montant"] });

export async function enregistrerTarif(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = tarifSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const { id, service_id, ...row } = p.data;
  const res = id ? await supabase.from("tarifs").update(row).eq("id", id) : await supabase.from("tarifs").insert(row);
  if (res.error) return dbError(res.error);
  refresh(`/admin/services/${service_id}`);
  return { ok: true };
}

export async function supprimerTarif(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const id = z.string().uuid().safeParse(fd.get("id")), sid = String(fd.get("service_id"));
  if (!id.success) return { error: "Tarif introuvable." };
  const { error } = await supabase.from("tarifs").delete().eq("id", id.data);
  if (error) return dbError(error);
  refresh(`/admin/services/${sid}`);
  return { ok: true };
}

// ───────── Projets ─────────
const categories = ["automatisation", "ia", "sites-web", "e-commerce", "applications-mobiles", "saas", "marketing-digital", "identite-visuelle"] as const;
const projetSchema = z.object({
  id: z.string().optional(), nom: req(120), slug, secteur: txt(120),
  categories: z.union([z.enum(categories), z.array(z.enum(categories))]).optional().transform((v) => (v ? (Array.isArray(v) ? v : [v]) : [])),
  resume: txt(600), contexte: txt(), objectif: txt(), probleme: txt(), solution: txt(),
  technologies: txt(500), resultats_verifies: txt(), url: optUrl, image_url: optUrl,
  accord_client: bool, publie: bool, ordre: int,
});
export async function enregistrerProjet(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = projetSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const { id, ...d } = p.data;
  if (d.publie && !d.accord_client) return { error: "Publication impossible sans l'accord écrit du client.", fieldErrors: { accord_client: "Obligatoire pour publier" } };
  const row = { ...d, slug: d.slug || slugify(d.nom), technologies: d.technologies.split(",").map((t) => t.trim()).filter(Boolean), resultats_verifies: lines(d.resultats_verifies) };
  const res = id ? await supabase.from("projets").update(row).eq("id", id).select("id").single() : await supabase.from("projets").insert(row).select("id").single();
  if (res.error) return dbError(res.error);
  refresh("/admin/projets", "/projets");
  if (!id) redirect(`/admin/projets/${res.data.id}`);
  return { ok: true };
}

// ───────── Outils ─────────
const toolCategories = ["Intelligence artificielle", "Automatisation", "Création web", "Développement", "Marketing", "Analyse et performance", "CRM et communication"] as const;
const outilSchema = z.object({
  id: z.string().optional(), nom: req(80), slug, categorie: z.enum(toolCategories), description: req(300), usage: req(300), logo_url: optUrl, publie: bool, ordre: int,
});
export async function enregistrerOutil(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = outilSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const { id, ...d } = p.data;
  const row = { ...d, slug: d.slug || slugify(d.nom) };
  const res = id ? await supabase.from("outils").update(row).eq("id", id) : await supabase.from("outils").insert(row);
  if (res.error) return dbError(res.error);
  refresh("/admin/outils", "/outils");
  if (!id) redirect("/admin/outils");
  return { ok: true };
}

// ───────── Témoignages ─────────
const temoignageSchema = z.object({
  id: z.string().optional(), auteur: req(120), fonction: txt(120), entreprise: txt(120), citation: req(1200),
  consentement_obtenu: bool, preuve_consentement: txt(300), publie: bool,
});
export async function enregistrerTemoignage(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const p = temoignageSchema.safeParse(form(fd));
  if (!p.success) return formErrors(p.error);
  const { id, ...d } = p.data;
  if (d.publie && !d.consentement_obtenu) return { error: "Publication impossible sans le consentement de l'auteur.", fieldErrors: { consentement_obtenu: "Obligatoire pour publier" } };
  const res = id ? await supabase.from("temoignages").update(d).eq("id", id) : await supabase.from("temoignages").insert(d);
  if (res.error) return dbError(res.error);
  refresh("/admin/projets", "/");
  return { ok: true };
}

// ───────── Suppression (projets, outils, témoignages) ─────────
const tables = { projets: "/admin/projets", outils: "/admin/outils", temoignages: "/admin/projets" } as const;
export async function supprimer(_: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await requireRole([...EDITION]);
  const table = String(fd.get("table")) as keyof typeof tables;
  const id = z.string().uuid().safeParse(fd.get("id"));
  if (!(table in tables) || !id.success) return { error: "Élément introuvable." };
  if (fd.get("confirmer") !== "on") return { error: "Cochez « Je confirme la suppression »." };
  const { error } = await supabase.from(table).delete().eq("id", id.data);
  if (error) return dbError(error);
  refresh(tables[table]);
  redirect(tables[table]);
}
