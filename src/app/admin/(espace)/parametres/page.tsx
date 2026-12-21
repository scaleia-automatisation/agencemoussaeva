import { majParametres } from "@/app/admin/actions";
import { ActionForm, Field, TextArea } from "@/components/admin/forms";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Paramètres" };

type V = Record<string, string | null>;

export default async function SettingsPage() {
  const { supabase } = await requireRole(["admin"]);
  const { data } = await supabase.from("parametres_site").select("cle, valeur, updated_at");
  const v = (cle: string) => ((data ?? []).find((r) => r.cle === cle)?.valeur ?? {}) as V;
  const id = v("identite"), c = v("contact"), r = v("reseaux_sociaux"), l = v("legal");
  const d = ((data ?? []).find((x) => x.cle === "devis")?.valeur ?? {}) as { fourchettes_budget?: string[]; validite_jours?: number | null; conditions_par_defaut?: string };
  const card = "rounded-2xl border border-trait bg-white p-6 sm:p-8";
  const grid = "mt-6 grid gap-4 sm:grid-cols-2";

  return (
    <>
      <h1 className="text-3xl">Paramètres du site</h1>
      <p className="mt-1 max-w-2xl text-ardoise">Ces informations s'affichent sur le site (pied de page, contact, WhatsApp, pages légales, données structurées). Un champ vide est masqué sur le site. Les modifications sont visibles immédiatement.</p>

      <div className="mt-8 space-y-6">
        <section className={card} aria-labelledby="p-contact">
          <h2 id="p-contact" className="text-xl">Coordonnées</h2>
          <ActionForm action={majParametres} submitLabel="Enregistrer les coordonnées">
            <input type="hidden" name="cle" value="contact" />
            <div className={grid}>
              <Field name="email" label="Email de contact" type="email" defaultValue={c.email} />
              <Field name="telephone" label="Téléphone" defaultValue={c.telephone} hint="Tel qu'il doit s'afficher, ex. +221 77 000 00 00" />
              <Field name="whatsapp" label="Numéro WhatsApp" defaultValue={c.whatsapp} hint="Chiffres uniquement avec l'indicatif, ex. 221770000000. Active le bouton flottant." />
              <Field name="horaires" label="Horaires" defaultValue={c.horaires} />
              <Field name="rue" label="Adresse" defaultValue={c.rue} />
              <Field name="ville" label="Ville" defaultValue={c.ville} />
              <Field name="pays" label="Pays" defaultValue={c.pays} />
            </div>
          </ActionForm>
        </section>

        <section className={card} aria-labelledby="p-reseaux">
          <h2 id="p-reseaux" className="text-xl">Réseaux sociaux</h2>
          <ActionForm action={majParametres} submitLabel="Enregistrer les réseaux">
            <input type="hidden" name="cle" value="reseaux_sociaux" />
            <div className={grid}>
              {(["linkedin", "facebook", "instagram", "tiktok", "youtube"] as const).map((k) => (
                <Field key={k} name={k} label={k[0].toUpperCase() + k.slice(1)} type="url" defaultValue={r[k]} hint="URL complète, https://…" />
              ))}
            </div>
          </ActionForm>
        </section>

        <section className={card} aria-labelledby="p-legal">
          <h2 id="p-legal" className="text-xl">Informations légales</h2>
          <ActionForm action={majParametres} submitLabel="Enregistrer les informations légales">
            <input type="hidden" name="cle" value="legal" />
            <div className={grid}>
              <Field name="raison_sociale" label="Raison sociale" defaultValue={l.raison_sociale} />
              <Field name="forme_juridique" label="Forme juridique" defaultValue={l.forme_juridique} />
              <Field name="rccm" label="RCCM" defaultValue={l.rccm} />
              <Field name="ninea" label="NINEA" defaultValue={l.ninea} />
              <Field name="directeur_publication" label="Directeur de la publication" defaultValue={l.directeur_publication} />
              <Field name="hebergeur" label="Hébergeur (nom, adresse, contact)" defaultValue={l.hebergeur} />
            </div>
          </ActionForm>
        </section>

        <section className={card} aria-labelledby="p-devis">
          <h2 id="p-devis" className="text-xl">Devis</h2>
          <ActionForm action={majParametres} submitLabel="Enregistrer les paramètres de devis">
            <input type="hidden" name="cle" value="devis" />
            <div className="mt-6 grid gap-4">
              <TextArea name="fourchettes_budget" label="Fourchettes de budget proposées (une par ligne)" defaultValue={(d.fourchettes_budget ?? []).join("\n")} rows={6} />
              <Field name="validite_jours" label="Validité des devis (jours)" type="number" defaultValue={d.validite_jours == null ? "" : String(d.validite_jours)} hint="Laisser vide pour ne pas afficher de durée de validité." />
              <TextArea name="conditions_par_defaut" label="Conditions par défaut imprimées sur les devis" defaultValue={d.conditions_par_defaut ?? ""} rows={4} hint="Ex. modalités de paiement, acompte. Laisser vide si non défini." />
            </div>
          </ActionForm>
        </section>

        <section className={card} aria-labelledby="p-identite">
          <h2 id="p-identite" className="text-xl">Identité</h2>
          <ActionForm action={majParametres} submitLabel="Enregistrer l'identité">
            <input type="hidden" name="cle" value="identite" />
            <div className={grid}>
              <Field name="nom" label="Nom court" defaultValue={id.nom} required />
              <Field name="nom_complet" label="Nom complet" defaultValue={id.nom_complet} required />
              <Field name="signature" label="Signature commerciale" defaultValue={id.signature} />
              <Field name="signature_secondaire" label="Signature secondaire" defaultValue={id.signature_secondaire} />
              <Field name="logo_url" label="URL du logo officiel" type="url" defaultValue={id.logo_url} hint="Le téléversement direct arrive avec la médiathèque (Bloc 3)." />
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
