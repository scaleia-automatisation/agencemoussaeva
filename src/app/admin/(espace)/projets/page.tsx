import Link from "next/link";
import { enregistrerTemoignage } from "@/app/admin/catalogue-actions";
import { ActionForm, Check, Field, TextArea } from "@/components/admin/forms";
import { Badge, card, grid, PageTitle } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Projets" };

export default async function AdminProjects() {
  const { supabase } = await requireRole(["admin", "editeur"]);
  const [{ data: projets }, { data: temoignages }] = await Promise.all([
    supabase.from("projets").select("id, nom, secteur, publie, accord_client, categories").order("ordre"),
    supabase.from("temoignages").select("*").order("created_at", { ascending: false }),
  ]);
  return (
    <>
      <PageTitle title="Projets et réalisations" text="Un projet ne peut être publié qu'avec l'accord écrit du client. N'indiquez que des résultats vérifiés." action={{ href: "/admin/projets/nouveau", label: "Nouveau projet" }} />
      <div className={`${card} mt-8`}>
        {(projets ?? []).length === 0 ? <p className="text-ardoise">Aucun projet pour l'instant. Le site affiche un message honnête à la place du portfolio.</p> : (
          <ul className="divide-y divide-trait">
            {projets!.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <Link href={`/admin/projets/${p.id}`} className="font-medium hover:text-bleu">{p.nom}</Link>
                <span className="flex gap-2"><Badge on={p.accord_client} yes="Accord client" no="Sans accord" /><Badge on={p.publie} yes="Publié" no="Brouillon" /></span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="mt-10" aria-labelledby="temoignages">
        <h2 id="temoignages" className="text-2xl">Témoignages</h2>
        <p className="mt-1 max-w-2xl text-ardoise">Uniquement de vrais clients ayant donné leur accord. La section Témoignages de l'accueil apparaît dès qu'un témoignage est publié.</p>
        <div className="mt-4 space-y-4">
          {(temoignages ?? []).map((t) => (
            <details key={t.id} className={card}>
              <summary className="cursor-pointer"><span className="font-medium">{t.auteur}</span> <span className="text-ardoise">{t.entreprise}</span> <Badge on={t.publie} yes="Publié" no="Brouillon" /></summary>
              <ActionForm action={enregistrerTemoignage} submitLabel="Enregistrer"><input type="hidden" name="id" value={t.id} /><TemoignageFields t={t} /></ActionForm>
            </details>
          ))}
          <details className={card}>
            <summary className="cursor-pointer font-semibold text-bleu">Ajouter un témoignage</summary>
            <ActionForm action={enregistrerTemoignage} submitLabel="Ajouter"><TemoignageFields t={{}} /></ActionForm>
          </details>
        </div>
      </section>
    </>
  );
}

function TemoignageFields({ t }: { t: any }) {
  return (
    <div className={grid}>
      <Field name="auteur" label="Nom de la personne" defaultValue={t.auteur} required />
      <Field name="fonction" label="Fonction" defaultValue={t.fonction} />
      <Field name="entreprise" label="Entreprise" defaultValue={t.entreprise} />
      <Field name="preuve_consentement" label="Preuve du consentement" defaultValue={t.preuve_consentement} hint="ex. email du 12/01/2027 archivé" />
      <TextArea name="citation" label="Témoignage (mot pour mot)" defaultValue={t.citation} required />
      <Check name="consentement_obtenu" label="Consentement écrit obtenu" defaultChecked={t.consentement_obtenu} />
      <Check name="publie" label="Publier sur le site" defaultChecked={t.publie} />
    </div>
  );
}
