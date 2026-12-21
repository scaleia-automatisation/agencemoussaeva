/**
 * Paramètres administrables du site ACP.
 * Bloc 1 : lus depuis les variables d'environnement publiques.
 * Bloc 2 : remplacés par la table `parametres_site` (Supabase) éditable dans l'administration.
 * Règle : aucune coordonnée n'est inventée. Une valeur vide masque l'élément concerné.
 */
const env = (v: string | undefined) => (v && v.trim() !== "" ? v.trim() : null);

export const site = {
  name: "ACP",
  legalName: "Agence de Croissance & Performance",
  url: (env(process.env.NEXT_PUBLIC_SITE_URL) ?? (process.env.VERCEL ? "https://kollab-agence.vercel.app" : "http://localhost:3000")).replace(/\/$/, ""),
  signature: "Développez votre activité. Accélérez votre croissance.",
  signatureSecondary: "Plus de croissance. Moins de contraintes. Plus de performance.",
  promise:
    "Nous aidons les entreprises à exploiter leur potentiel de croissance grâce à des stratégies efficaces et des solutions digitales adaptées à leurs besoins.",
  description:
    "ACP, Agence de Croissance & Performance, accompagne les entreprises au Sénégal et en Afrique de l'Ouest : marketing digital, création web, automatisation et intelligence artificielle.",
  locale: "fr_SN",
  contact: {
    email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    phone: env(process.env.NEXT_PUBLIC_CONTACT_PHONE),
    whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
    street: env(process.env.NEXT_PUBLIC_ADDRESS_STREET),
    city: env(process.env.NEXT_PUBLIC_ADDRESS_CITY),
    country: env(process.env.NEXT_PUBLIC_ADDRESS_COUNTRY),
    openingHours: env(process.env.NEXT_PUBLIC_OPENING_HOURS),
  },
  social: [
    { label: "LinkedIn", href: env(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN) },
    { label: "Facebook", href: env(process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK) },
    { label: "Instagram", href: env(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM) },
    { label: "TikTok", href: env(process.env.NEXT_PUBLIC_SOCIAL_TIKTOK) },
    { label: "YouTube", href: env(process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE) },
  ].filter((s): s is { label: string; href: string } => s.href !== null),
  legal: {
    companyName: env(process.env.NEXT_PUBLIC_LEGAL_COMPANY_NAME),
    form: env(process.env.NEXT_PUBLIC_LEGAL_FORM),
    rccm: env(process.env.NEXT_PUBLIC_LEGAL_RCCM),
    ninea: env(process.env.NEXT_PUBLIC_LEGAL_NINEA),
    director: env(process.env.NEXT_PUBLIC_LEGAL_DIRECTOR),
    host: env(process.env.NEXT_PUBLIC_LEGAL_HOST),
  },
} as const;

/** Lien WhatsApp avec message prérempli, ou null si aucun numéro n'est configuré. */
export function whatsappLink(message: string): string | null {
  if (!site.contact.whatsapp) return null;
  const digits = site.contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
