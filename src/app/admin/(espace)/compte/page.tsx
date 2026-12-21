import { changerMotDePasse } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/admin/forms";
import { requireRole } from "@/lib/admin/auth";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { profile } = await requireRole(["admin", "commercial", "editeur"]);
  return (
    <>
      <h1 className="text-3xl">Mon compte</h1>
      <p className="mt-1 text-ardoise">{profile.email}</p>
      <section className="mt-8 max-w-xl rounded-2xl border border-trait bg-white p-6 sm:p-8">
        <h2 className="text-xl">Changer de mot de passe</h2>
        <p className="mt-1 text-sm text-ardoise">12 caractères minimum, avec une minuscule, une majuscule et un chiffre.</p>
        <ActionForm action={changerMotDePasse} submitLabel="Changer le mot de passe" successLabel="Mot de passe changé.">
          <div className="mt-6 space-y-4">
            <Field name="password" label="Nouveau mot de passe" type="password" required />
            <Field name="confirmation" label="Confirmer" type="password" required />
          </div>
        </ActionForm>
      </section>
    </>
  );
}
