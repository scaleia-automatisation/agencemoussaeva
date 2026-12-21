import Link from "next/link";
import { notFound } from "next/navigation";
import { enregistrerLigne, genererVersion, majDemande, marquerEnvoye, supprimerLigne } from "@/app/admin/devis-actions";
import { ActionForm, Check, Select, TextArea } from "@/components/admin/forms";
import { PageTitle, card } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";
import { fcfa, montantLigne, totaux } from "@/lib/devis/engine";
import { couleurStatut, libellesStatut } from "@/lib/devis/statuts";
import { lienPdf } from "@/lib/devis/versions";

export const metadata = { title: "Demande de devis" };

type Besoin = { code: string; nom: string; quantite: number | null; options: string[]; reponses: Record<string, string | string[]> };
type Reponses = {
  entreprise?: { nom: string; site: string; taille: string; secteur: string; pays: string; ville: string };
  besoins?: Besoin[]; autre?: string | null; souhaits?: { envoi_email: boolean; conseiller: boolean };
};

const frais = [{ value: "unique", label: "Unique" }, { value: "installation", label: "Mise en place" }, { value: "mensuel", label: "Mensuel" }];
const input = "w-full rounded-lg border border-trait bg-white px-2.5 py-1.5 text-sm";

function LigneChamps({ l, prefix }: { l?: { libelle: string; quantite: number; prix_unitaire: number; type_frais: string; remise_pct: number }; prefix: string }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(0,3fr)_5rem_8rem_9rem_5rem]">
      <input aria-label="Libellé" name="libelle" defaultValue={l?.libelle} required className={input} id={`${prefix}-lib`} />
      <input aria-label="Quantité" name="quantite" defaultValue={l ? String(l.quantite) : "1"} inputMode="decimal" className={input} />
      <input aria-label="Prix unitaire en FCFA (0 = sur devis)" name="prix_unitaire" defaultValue={l ? String(l.prix_unitaire) : "0"} inputMode="numeric" className={input} />
      <select aria-label="Type de frais" name="type_frais" defaultValue={l?.type_frais ?? "unique"} className={input}>
        {frais.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <input aria-label="Remise en %" name="remise_pct" defaultValue={l ? String(l.remise_pct) : "0"} inputMode="decimal" className={input} />
    </div>
  );
}

export default async function DevisDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase } = await requireRole(["admin", "commercial"]);
  const { data: d } = await supabase
    .from("demandes_devis")
    .select("*, prospects(id, reference, nom_contact, email, telephone, ville, pays, secteur, entreprises(nom, site_web, taille))")
    .eq("id", id)
    .maybeSingle();
  if (!d) notFound();
  const [{ data: lignes }, { data: versions }, { data: prestations }] = await Promise.all([
    supabase.from("lignes_devis").select("*").eq("demande_id", id).order("ordre"),
    supabase.from("versions_devis").select("id, numero, contenu, pdf_chemin, envoye_le, canal_envoi, created_at, utilisateurs_admin(nom, email)").eq("demande_id", id).order("numero", { ascending: false }),
    supabase.from("prestations").select("id, nom").eq("actif", true).order("nom"),
  ]);

  const r = (d.reponses ?? {}) as Reponses;
  const p = d.prospects as { reference: string; nom_contact: string; email: string | null; telephone: string | null; ville: string | null; pays: string | null; secteur: string | null; entreprises: { nom: string; site_web: string | null; taille: string | null } | null };
  const calc = (lignes ?? []).map((l) => ({ ...l, quantite: Number(l.quantite), prix_unitaire: Number(l.prix_unitaire), remise_pct: Number(l.remise_pct), chiffree: Number(l.prix_unitaire) > 0, minimum: false }));
  const t = totaux(calc);
  const liens = await Promise.all((versions ?? []).map(async (v) => ({ id: v.id, url: v.pdf_chemin ? await lienPdf(v.pdf_chemin, 600) : null, partage: v.pdf_chemin ? await lienPdf(v.pdf_chemin, 7 * 86400) : null })));
  const lien = (vid: string) => liens.find((x) => x.id === vid);
  const tel = p.telephone?.replace(/\D/g, "") ?? "";
  const date = (s: string) => new Date(s).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });

  return (
    <>
      <PageTitle title={`Devis ${d.reference}`} back={{ href: "/admin/devis", label: "Toutes les demandes" }} text={`Reçu le ${date(d.created_at)}. Prospect ${p.reference}.`} />
      <p className="mt-3"><span className={`rounded-full px-3 py-1 text-sm font-semibold ${couleurStatut[d.statut]}`}>{libellesStatut[d.statut]}</span></p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className={card} aria-labelledby="t-client">
          <h2 id="t-client" className="text-xl">Client</h2>
          <dl className="mt-4 grid grid-cols-[9rem_1fr] gap-y-2 text-sm">
            <dt className="text-ardoise">Entreprise</dt><dd>{p.entreprises?.nom ?? "-"}</dd>
            <dt className="text-ardoise">Contact</dt><dd>{p.nom_contact}</dd>
            <dt className="text-ardoise">Email</dt><dd>{p.email ? <a className="link" href={`mailto:${p.email}`}>{p.email}</a> : "-"}</dd>
            <dt className="text-ardoise">Téléphone</dt><dd>{p.telephone ?? "-"}{tel && <>, <a className="link" href={`https://wa.me/${tel}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}</dd>
            <dt className="text-ardoise">Localisation</dt><dd>{[p.ville, p.pays].filter(Boolean).join(", ") || "-"}</dd>
            <dt className="text-ardoise">Secteur</dt><dd>{p.secteur ?? "-"}</dd>
            <dt className="text-ardoise">Taille</dt><dd>{p.entreprises?.taille ?? "-"}</dd>
            <dt className="text-ardoise">Site</dt><dd>{p.entreprises?.site_web ? <a className="link" href={p.entreprises.site_web} target="_blank" rel="noopener noreferrer">{p.entreprises.site_web}</a> : "-"}</dd>
            <dt className="text-ardoise">Budget annoncé</dt><dd>{d.budget_annonce ?? "-"}</dd>
            <dt className="text-ardoise">Délai souhaité</dt><dd>{d.delai_souhaite ?? "-"}</dd>
            <dt className="text-ardoise">Source</dt><dd>{d.source ?? "-"}</dd>
            <dt className="text-ardoise">Souhaits</dt><dd>{[r.souhaits?.envoi_email && "Recevoir le devis par email", r.souhaits?.conseiller && "Être rappelé par un conseiller"].filter(Boolean).join(", ") || "-"}</dd>
          </dl>
        </section>

        <section className={card} aria-labelledby="t-reponses">
          <h2 id="t-reponses" className="text-xl">Réponses du configurateur</h2>
          <div className="mt-4 space-y-4 text-sm">
            {(r.besoins ?? []).map((b) => (
              <div key={b.code}>
                <p className="font-semibold">{b.nom}{b.quantite ? ` (quantité ${b.quantite})` : ""}</p>
                {b.options.length > 0 && <p className="text-ardoise">Options : {b.options.join(", ")}</p>}
                <ul className="mt-1 space-y-0.5">
                  {Object.entries(b.reponses).filter(([, v]) => (Array.isArray(v) ? v.length : v)).map(([k, v]) => (
                    <li key={k}><span className="text-ardoise">{k.replace(/_/g, " ")} : </span>{Array.isArray(v) ? v.join(", ") : v}</li>
                  ))}
                </ul>
              </div>
            ))}
            {r.autre && <div><p className="font-semibold">Autre besoin</p><p className="whitespace-pre-line">{r.autre}</p></div>}
          </div>
        </section>
      </div>

      <section className={`${card} mt-6`} aria-labelledby="t-lignes">
        <h2 id="t-lignes" className="text-xl">Lignes du devis</h2>
        <p className="mt-1 text-sm text-ardoise">Prix unitaire à 0 : la ligne reste « à chiffrer » sur le PDF. Les remises sont plafonnées par le tarif de la prestation (sauf administrateur).</p>
        <div className="mt-4 hidden gap-2 px-1 text-xs font-semibold text-ardoise sm:grid sm:grid-cols-[minmax(0,3fr)_5rem_8rem_9rem_5rem]">
          <span>Libellé</span><span>Qté</span><span>Prix unitaire</span><span>Frais</span><span>Remise %</span>
        </div>
        <ul className="divide-y divide-trait">
          {calc.map((l) => (
            <li key={l.id} className="py-3">
              <ActionForm action={enregistrerLigne} submitLabel="Mettre à jour" className="text-sm">
                <input type="hidden" name="demande_id" value={id} />
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="prestation_id" value={l.prestation_id ?? ""} />
                <LigneChamps l={l} prefix={l.id} />
                <p className="mt-1 text-xs text-ardoise">{l.chiffree ? `Montant : ${fcfa(montantLigne(l))}${l.type_frais === "mensuel" ? " /mois" : ""}` : "À chiffrer"}</p>
              </ActionForm>
              <ActionForm action={supprimerLigne} submitLabel="Supprimer la ligne" successLabel="Ligne supprimée." className="mt-2 text-sm">
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="demande_id" value={id} />
                <Check name="confirmer" label="Confirmer la suppression de cette ligne" />
              </ActionForm>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-xl bg-brume p-4 text-right text-sm">
          <p className="text-base font-bold">Total mise en place : {calc.some((l) => l.chiffree) ? fcfa(t.total_unique) : "à chiffrer"}</p>
          {t.total_mensuel > 0 && <p className="font-semibold">Total mensuel : {fcfa(t.total_mensuel)} /mois</p>}
          {calc.some((l) => !l.chiffree) && <p className="text-ardoise">{calc.filter((l) => !l.chiffree).length} ligne(s) encore à chiffrer.</p>}
        </div>

        <h3 className="mt-8 text-lg">Ajouter une ligne</h3>
        <ActionForm action={enregistrerLigne} submitLabel="Ajouter la ligne" successLabel="Ligne ajoutée." className="mt-3 text-sm">
          <input type="hidden" name="demande_id" value={id} />
          <label className="mb-2 block">Prestation liée (facultatif, sert au plafond de remise)
            <select name="prestation_id" className={`${input} mt-1 max-w-md`} defaultValue="">
              <option value="">Aucune (ligne libre)</option>
              {(prestations ?? []).map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}
            </select>
          </label>
          <LigneChamps prefix="nouvelle" />
        </ActionForm>
      </section>

      <section className={`${card} mt-6`} aria-labelledby="t-suivi">
        <h2 id="t-suivi" className="text-xl">Suivi et conditions</h2>
        <ActionForm action={majDemande} submitLabel="Enregistrer">
          <input type="hidden" name="id" value={id} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Select name="statut" label="Statut" defaultValue={d.statut} options={Object.entries(libellesStatut).map(([value, label]) => ({ value, label }))} />
            <div />
            <TextArea name="hypotheses" label="Hypothèses (une par ligne)" defaultValue={(d.hypotheses ?? []).join("\n")} rows={4} />
            <TextArea name="a_confirmer" label="Éléments à confirmer (un par ligne)" defaultValue={(d.a_confirmer ?? []).join("\n")} rows={4} />
            <TextArea name="conditions" label="Conditions imprimées sur le devis" defaultValue={d.conditions} rows={4} />
            <TextArea name="commentaire_interne" label="Commentaire interne (jamais imprimé)" defaultValue={d.commentaire_interne} rows={4} />
          </div>
        </ActionForm>
      </section>

      <section className={`${card} mt-6`} aria-labelledby="t-versions">
        <h2 id="t-versions" className="text-xl">Versions et envois</h2>
        <ActionForm action={genererVersion} submitLabel="Générer une nouvelle version PDF" successLabel="Nouvelle version générée." className="mt-4">
          <input type="hidden" name="demande_id" value={id} />
          <Check name="definitif" label="Devis définitif (validé par l'équipe)" hint="Sans cette case, le PDF porte la mention « Proposition estimative »." />
        </ActionForm>
        <p className="mt-4 rounded-xl border border-dashed border-trait p-3 text-sm text-ardoise">
          L'envoi automatique par email sera branché avec la messagerie transactionnelle (Bloc 7). En attendant, téléchargez le PDF, envoyez-le depuis votre messagerie ou WhatsApp, puis enregistrez l'envoi ci-dessous.
        </p>
        <ul className="mt-6 space-y-4">
          {(versions ?? []).map((v) => {
            const c = v.contenu as { estimatif?: boolean; total_unique?: number; total_mensuel?: number };
            const auteur = v.utilisateurs_admin as unknown as { nom: string | null; email: string } | null;
            const l = lien(v.id);
            const msg = `Bonjour ${p.nom_contact}, voici votre ${c.estimatif ? "proposition estimative" : "devis"} ACP ${d.reference} : ${l?.partage ?? ""}`;
            return (
              <li key={v.id} className="rounded-xl border border-trait p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">Version {v.numero} <span className="font-normal text-ardoise">({c.estimatif ? "estimative" : "définitive"}), {date(v.created_at)}, {auteur ? auteur.nom ?? auteur.email : "générée automatiquement"}</span></p>
                  <div className="flex flex-wrap gap-3 text-sm font-semibold">
                    {l?.url && <a className="link text-bleu" href={l.url}>Télécharger le PDF</a>}
                    {tel && l?.partage && <a className="link text-bleu" href={`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Partager par WhatsApp</a>}
                    {p.email && <a className="link text-bleu" href={`mailto:${p.email}?subject=${encodeURIComponent(`Votre devis ACP ${d.reference}`)}&body=${encodeURIComponent(msg)}`}>Préparer l'email</a>}
                  </div>
                </div>
                <p className="mt-1 text-sm text-ardoise">{c.total_unique ? `Mise en place ${fcfa(c.total_unique)}` : "Montant à chiffrer"}{c.total_mensuel ? `, mensuel ${fcfa(c.total_mensuel)}` : ""}</p>
                {v.envoye_le ? (
                  <p className="mt-2 text-sm text-emerald-800">Envoyée le {date(v.envoye_le)} ({v.canal_envoi === "main_propre" ? "remise en main propre" : v.canal_envoi}).</p>
                ) : (
                  <ActionForm action={marquerEnvoye} submitLabel="Enregistrer l'envoi" successLabel="Envoi enregistré." className="mt-2 text-sm">
                    <input type="hidden" name="version_id" value={v.id} />
                    <input type="hidden" name="demande_id" value={id} />
                    <label className="block">Canal utilisé
                      <select name="canal" className={`${input} mt-1 max-w-xs`} defaultValue="email">
                        <option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="main_propre">Remise en main propre</option>
                      </select>
                    </label>
                  </ActionForm>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-ardoise">Les liens de partage donnent accès au PDF pendant 7 jours.</p>
      </section>
      <p className="mt-6 text-sm"><Link href="/admin/devis" className="link">Retour aux demandes</Link></p>
    </>
  );
}
