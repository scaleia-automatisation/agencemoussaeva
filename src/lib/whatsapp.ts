/** Lien WhatsApp avec message prérempli, ou null si aucun numéro n'est configuré. */
export function whatsappHref(number: string | null, message: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
