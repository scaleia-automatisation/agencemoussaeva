import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** Client lié à la session de l'utilisateur connecté (administration). Soumis à la RLS. */
export async function createSessionClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Appel depuis un Server Component : le proxy rafraîchit déjà la session.
        }
      },
    },
  });
}

/** Client anonyme sans cookie, pour lire le contenu public. Soumis à la RLS. */
export function createPublicClient() {
  return createPlainClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Client « service » : contourne la RLS. Réservé au serveur (routes API des formulaires,
 * tâches planifiées). Ne jamais l'importer dans un composant client.
 */
export function createServiceClient() {
  if (typeof window !== "undefined") throw new Error("createServiceClient ne doit jamais être appelé côté navigateur.");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquant.");
  return createPlainClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
