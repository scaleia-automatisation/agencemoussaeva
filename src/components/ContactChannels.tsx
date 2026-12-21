import Link from "next/link";
import { CalendarDays, Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { getSiteSettings, whatsappHref } from "@/lib/settings";
import { routes } from "@/lib/nav";

/** Canaux de contact réellement configurés. Signale clairement ceux qui restent à renseigner. */
export async function ContactChannels({ whatsappMessage = "Bonjour ACP, je souhaite échanger sur mon projet." }: { whatsappMessage?: string }) {
  const { contact: c } = await getSiteSettings();
  const wa = whatsappHref(c.whatsapp, whatsappMessage);
  const channels = [
    wa && { icon: MessageCircle, label: "WhatsApp", value: "Écrire sur WhatsApp", href: wa, event: "whatsapp_click", external: true },
    c.email && { icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}`, event: "email_click", external: false },
    c.phone && { icon: Phone, label: "Téléphone", value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}`, event: "phone_click", external: false },
  ].filter(Boolean) as { icon: LucideIcon; label: string; value: string; href: string; event: string; external: boolean }[];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {channels.map((ch) => (
        <a key={ch.label} href={ch.href} data-event={ch.event} {...(ch.external && { target: "_blank", rel: "noopener noreferrer" })} className="group rounded-[1.5rem] border border-trait bg-white p-6 transition-colors hover:border-bleu">
          <p className="flex items-center gap-2 text-sm text-ardoise"><ch.icon aria-hidden="true" className="h-4 w-4 text-bleu" />{ch.label}</p>
          <p className="mt-1 break-words text-lg font-semibold group-hover:text-bleu">{ch.value}</p>
        </a>
      ))}
      <Link href={routes.booking} className="group rounded-[1.5rem] border border-trait bg-white p-6 transition-colors hover:border-bleu">
        <p className="flex items-center gap-2 text-sm text-ardoise"><CalendarDays aria-hidden="true" className="h-4 w-4 text-bleu" />Appel découverte</p>
        <p className="mt-1 text-lg font-semibold group-hover:text-bleu">30 minutes, gratuit</p>
      </Link>
      {channels.length === 0 && (
        <div className="rounded-[1.5rem] border border-dashed border-encre/25 p-6 sm:col-span-2">
          <p className="font-semibold">Coordonnées à renseigner</p>
          <p className="mt-1 text-sm text-ardoise">Email, téléphone et numéro WhatsApp d'ACP ne sont pas encore configurés dans les paramètres du site.</p>
        </div>
      )}
    </div>
  );
}
