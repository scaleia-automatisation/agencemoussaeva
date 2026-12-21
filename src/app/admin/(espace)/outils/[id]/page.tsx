import { notFound } from "next/navigation";
import { enregistrerOutil, supprimer } from "@/app/admin/catalogue-actions";
import { ActionForm, Check, Field, Select, TextArea } from "@/components/admin/forms";
import { MediaField } from "@/components/admin/MediaField";
import { card, grid, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Outil" };
const categories = ["Intelligence artificielle", "Automatisation", "Création web", "Développement", "Marketing", "Analyse et performance", "CRM et communication"];

export default async function EditTool({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin", "editeur"]);
  const isNew = id === "nouveau";
  let t: any = { publie: true, ordre: 0 };
  if (!isNew) {
    const { data } = await supabase.from("outils").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    t = data;
  }
  return (
    <>
      <PageTitle title={isNew ? "Nouvel outil" : t.nom} back={{ href: "/admin/outils", label: "Outils" }} />
      <section className={`${card} mt-8`}>
        <ActionForm action={enregistrerOutil} submitLabel={isNew ? "Créer l'outil" : "Enregistrer"}>
          {!isNew && <input type="hidden" name="id" value={t.id} />}
          <div className={grid}>
            <Field name="nom" label="Nom" defaultValue={t.nom} required />
            <Select name="categorie" label="Catégorie" defaultValue={t.categorie} options={categories.map((c) => ({ value: c, label: c }))} />
            <TextArea name="description" label="Description" defaultValue={t.description} rows={2} required />
            <TextArea name="usage" label="Utilisation par ACP" defaultValue={t.usage} rows={2} required />
            <MediaField name="logo_url" label="Logo" defaultValue={t.logo_url} />
            <Field name="slug" label="Identifiant" defaultValue={t.slug} hint="Vide = généré depuis le nom" />
            <Field name="ordre" label="Ordre" type="number" defaultValue={String(t.ordre)} />
            <div className="self-end"><Check name="publie" label="Afficher sur le site" defaultChecked={t.publie} /></div>
          </div>
        </ActionForm>
      </section>
      {!isNew && (
        <section className={`${card} mt-6`}>
          <h2 className="text-lg">Supprimer cet outil</h2>
          <ActionForm action={supprimer} submitLabel="Supprimer définitivement">
            <input type="hidden" name="table" value="outils" /><input type="hidden" name="id" value={t.id} />
            <div className="mt-3"><Check name="confirmer" label="Je confirme la suppression" /></div>
          </ActionForm>
        </section>
      )}
    </>
  );
}
