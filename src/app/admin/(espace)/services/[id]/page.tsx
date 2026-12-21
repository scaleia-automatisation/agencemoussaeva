import { notFound } from "next/navigation";
import { enregistrerPrestation, enregistrerService, enregistrerTarif, supprimerTarif } from "@/app/admin/catalogue-actions";
import { ActionForm, Check, Field, Select, TextArea } from "@/components/admin/forms";
import { MediaField } from "@/components/admin/MediaField";
import { card, grid, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";
import { poles } from "@/lib/content/poles";

export const metadata = { title: "Modifier un service" };

const modes = [{ value: "devis", label: "Sur devis" }, { value: "a_partir_de", label: "À partir de" }, { value: "fixe", label: "Prix fixe" }];
const frais = [{ value: "unique", label: "Paiement unique" }, { value: "installation", label: "Frais d'installation" }, { value: "mensuel", label: "Abonnement mensuel" }];

export default async function EditService({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin", "editeur"]);
  const isNew = id === "nouveau";
  let s: any = { actif: false, ordre: 0, pole: "marketing-acquisition", benefices: [], livrables: [], public_cible: [], etapes: [], faq: [], prestations: [] };
  if (!isNew) {
    const { data } = await supabase.from("services").select("*, prestations(*, tarifs(*))").eq("id", id).maybeSingle();
    if (!data) notFound();
    s = data;
  }
  const prestations = [...(s.prestations ?? [])].sort((a: any, b: any) => a.ordre - b.ordre);

  return (
    <>
      <PageTitle title={isNew ? "Nouveau service" : s.titre} back={{ href: "/admin/services", label: "Services et tarifs" }} text={isNew ? "Le service est créé désactivé : activez-le quand son contenu est prêt." : undefined} />

      <section className={`${card} mt-8`} aria-labelledby="fiche">
        <h2 id="fiche" className="text-xl">Fiche du service</h2>
        <ActionForm action={enregistrerService} submitLabel={isNew ? "Créer le service" : "Enregistrer la fiche"}>
          {!isNew && <input type="hidden" name="id" value={s.id} />}
          <div className={grid}>
            <Field name="titre" label="Nom du service" defaultValue={s.titre} required />
            <Field name="nav_label" label="Libellé dans le menu" defaultValue={s.nav_label} required />
            <Select name="pole" label="Pôle" defaultValue={s.pole} options={poles.map((p) => ({ value: p.id, label: `${p.index} ${p.name}` }))} />
            <Field name="slug" label="Adresse (slug)" defaultValue={s.slug} hint="Vide = générée depuis le nom. Modifier l'adresse d'une page en ligne casse ses liens existants." />
            <Field name="seo_titre" label="Titre SEO" defaultValue={s.seo_titre} required hint="70 caractères maximum" />
            <Field name="seo_description" label="Meta description" defaultValue={s.seo_description} required hint="170 caractères maximum" />
            <TextArea name="intro" label="Description" defaultValue={s.intro} required />
            <TextArea name="probleme" label="Problème résolu" defaultValue={s.probleme} required />
            <TextArea name="benefices" label="Bénéfices" defaultValue={s.benefices.join("\n")} hint="Un bénéfice par ligne" />
            <TextArea name="livrables" label="Fonctionnalités ou livrables" defaultValue={s.livrables.join("\n")} hint="Un élément par ligne" />
            <TextArea name="public_cible" label="Pour qui ?" defaultValue={s.public_cible.join("\n")} hint="Un profil par ligne" rows={3} />
            <TextArea name="etapes" label="Comment ça fonctionne ?" defaultValue={s.etapes.map((e: any) => `${e.title} | ${e.text}`).join("\n")} hint="Une étape par ligne : Titre | Explication" />
            <TextArea name="faq" label="Questions fréquentes" defaultValue={s.faq.map((f: any) => `${f.q} | ${f.a}`).join("\n")} hint="Une question par ligne : Question | Réponse" />
            <MediaField name="image_url" label="Image du service" defaultValue={s.image_url} />
            <Field name="ordre" label="Ordre d'affichage" type="number" defaultValue={String(s.ordre)} />
            <div className="self-end"><Check name="actif" label="Service en ligne" defaultChecked={s.actif} /></div>
          </div>
        </ActionForm>
      </section>

      {!isNew && (
        <section className="mt-8" aria-labelledby="prestations">
          <h2 id="prestations" className="text-xl">Prestations et tarifs</h2>
          <div className="mt-4 space-y-5">
            {prestations.map((p: any) => (
              <article key={p.id} className={card}>
                <ActionForm action={enregistrerPrestation} submitLabel="Enregistrer la prestation">
                  <input type="hidden" name="id" value={p.id} /><input type="hidden" name="service_id" value={s.id} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field name="nom" label="Prestation" defaultValue={p.nom} required />
                    <Field name="code" label="Code" defaultValue={p.code} />
                    <TextArea name="resume" label="Résumé" defaultValue={p.resume} rows={2} required />
                    <TextArea name="documents" label="Documents téléchargeables" defaultValue={(p.documents ?? []).map((d: any) => `${d.label} | ${d.url}`).join("\n")} rows={2} hint="Un par ligne : Libellé | https://… (téléversez le PDF ci-dessous pour obtenir son lien)" />
                    <MediaField name="_pdf" label="Téléverser un PDF" kind="pdf" accept="application/pdf" />
                    <Field name="ordre" label="Ordre" type="number" defaultValue={String(p.ordre)} />
                    <div className="self-end"><Check name="actif" label="Prestation active" defaultChecked={p.actif} /></div>
                  </div>
                </ActionForm>

                <div className="mt-6 border-t border-trait pt-5">
                  <h3 className="font-semibold">Tarifs</h3>
                  {(p.tarifs ?? []).length === 0 && <p className="mt-1 text-sm text-ardoise">Aucun tarif : la prestation s'affiche « Sur devis ».</p>}
                  {[...(p.tarifs ?? [])].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at)).map((t: any) => (
                    <div key={t.id} className="mt-4 rounded-xl bg-brume/70 p-4">
                      <ActionForm action={enregistrerTarif} submitLabel="Enregistrer le tarif">
                        <TarifFields t={t} prestationId={p.id} serviceId={s.id} />
                      </ActionForm>
                      <ActionForm action={supprimerTarif} submitLabel="Supprimer ce tarif" successLabel="Supprimé.">
                        <input type="hidden" name="id" value={t.id} /><input type="hidden" name="service_id" value={s.id} />
                      </ActionForm>
                    </div>
                  ))}
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-semibold text-bleu">Ajouter un tarif</summary>
                    <div className="mt-3 rounded-xl bg-brume/70 p-4">
                      <ActionForm action={enregistrerTarif} submitLabel="Ajouter le tarif"><TarifFields t={{ libelle: "Tarif de base", mode: "devis", type_frais: "unique", actif: true, remise_max_pct: 0 }} prestationId={p.id} serviceId={s.id} /></ActionForm>
                    </div>
                  </details>
                </div>
              </article>
            ))}
            <details className={card}>
              <summary className="cursor-pointer font-semibold text-bleu">Ajouter une prestation</summary>
              <ActionForm action={enregistrerPrestation} submitLabel="Ajouter la prestation">
                <input type="hidden" name="service_id" value={s.id} />
                <div className={grid}>
                  <Field name="nom" label="Prestation" required />
                  <Field name="code" label="Code" hint="Vide = généré depuis le nom" />
                  <TextArea name="resume" label="Résumé" rows={2} required />
                  <input type="hidden" name="documents" value="" />
                  <Field name="ordre" label="Ordre" type="number" defaultValue={String(prestations.length)} />
                  <div className="self-end"><Check name="actif" label="Prestation active" defaultChecked /></div>
                </div>
              </ActionForm>
            </details>
          </div>
        </section>
      )}
    </>
  );
}

function TarifFields({ t, prestationId, serviceId }: { t: any; prestationId: string; serviceId: string }) {
  return (
    <>
      {t.id && <input type="hidden" name="id" value={t.id} />}
      <input type="hidden" name="prestation_id" value={prestationId} /><input type="hidden" name="service_id" value={serviceId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field name="libelle" label="Libellé" defaultValue={t.libelle} required />
        <Select name="mode" label="Type de prix" defaultValue={t.mode} options={modes} />
        <Field name="montant" label="Montant (FCFA)" defaultValue={t.montant != null ? String(t.montant) : ""} hint="Vide pour « Sur devis »" />
        <Select name="type_frais" label="Facturation" defaultValue={t.type_frais} options={frais} />
        <Field name="unite" label="Unité (optionnel)" defaultValue={t.unite} hint="ex. publication, page, utilisateur" />
        <Field name="remise_max_pct" label="Remise maximale autorisée (%)" type="number" defaultValue={String(t.remise_max_pct ?? 0)} />
        <Check name="actif" label="Tarif actif" defaultChecked={t.actif} />
      </div>
    </>
  );
}
