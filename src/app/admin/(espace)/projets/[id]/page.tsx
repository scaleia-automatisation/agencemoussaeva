import { notFound } from "next/navigation";
import { enregistrerProjet, supprimer } from "@/app/admin/catalogue-actions";
import { ActionForm, Check, Field, TextArea } from "@/components/admin/forms";
import { MediaField } from "@/components/admin/MediaField";
import { card, grid, PageTitle } from "@/components/admin/ui";
import { projectCategories } from "@/lib/content/categories";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Projet" };

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin", "editeur"]);
  const isNew = id === "nouveau";
  let p: any = { categories: [], technologies: [], resultats_verifies: [], ordre: 0 };
  if (!isNew) {
    const { data } = await supabase.from("projets").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    p = data;
  }
  return (
    <>
      <PageTitle title={isNew ? "Nouveau projet" : p.nom} back={{ href: "/admin/projets", label: "Projets" }} />
      <section className={`${card} mt-8`}>
        <ActionForm action={enregistrerProjet} submitLabel={isNew ? "Créer le projet" : "Enregistrer"}>
          {!isNew && <input type="hidden" name="id" value={p.id} />}
          <div className={grid}>
            <Field name="nom" label="Nom du projet ou du client" defaultValue={p.nom} required />
            <Field name="slug" label="Adresse (slug)" defaultValue={p.slug} hint="Vide = générée depuis le nom" />
            <Field name="secteur" label="Secteur" defaultValue={p.secteur} />
            <Field name="url" label="Lien vers le projet" type="url" defaultValue={p.url} />
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium">Catégories (filtres du portfolio)</legend>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {projectCategories.map((c) => <Check key={c.id} name="categories" value={c.id} label={c.label} defaultChecked={p.categories.includes(c.id)} />)}
              </div>
            </fieldset>
            <TextArea name="resume" label="Présentation" defaultValue={p.resume} rows={3} />
            <TextArea name="contexte" label="Contexte" defaultValue={p.contexte} rows={3} />
            <TextArea name="objectif" label="Objectif" defaultValue={p.objectif} rows={3} />
            <TextArea name="probleme" label="Problématique" defaultValue={p.probleme} rows={3} />
            <TextArea name="solution" label="Solution apportée (conception)" defaultValue={p.solution} rows={3} />
            <Field name="technologies" label="Technologies utilisées" defaultValue={p.technologies.join(", ")} hint="Séparées par des virgules" />
            <TextArea name="resultats_verifies" label="Résultats vérifiés" defaultValue={p.resultats_verifies.join("\n")} rows={3} hint="Un résultat par ligne. Uniquement des chiffres prouvés et validés par le client. Sinon, laissez vide." />
            <MediaField name="image_url" label="Logo ou image" defaultValue={p.image_url} />
            <Field name="ordre" label="Ordre" type="number" defaultValue={String(p.ordre)} />
            <div className="space-y-3 self-end">
              <Check name="accord_client" label="Accord écrit du client obtenu" defaultChecked={p.accord_client} />
              <Check name="publie" label="Publier dans le portfolio" defaultChecked={p.publie} />
            </div>
          </div>
        </ActionForm>
      </section>
      {!isNew && (
        <section className={`${card} mt-6`}>
          <h2 className="text-lg">Supprimer ce projet</h2>
          <ActionForm action={supprimer} submitLabel="Supprimer définitivement">
            <input type="hidden" name="table" value="projets" /><input type="hidden" name="id" value={p.id} />
            <div className="mt-3"><Check name="confirmer" label="Je confirme la suppression" /></div>
          </ActionForm>
        </section>
      )}
    </>
  );
}
