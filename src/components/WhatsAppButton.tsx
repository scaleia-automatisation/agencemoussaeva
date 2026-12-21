"use client";

import { usePathname } from "next/navigation";
import { whatsappHref } from "@/lib/whatsapp";

const messages: [RegExp, string][] = [
  [/^\/services\/acquisition/, "Bonjour ACP, je souhaite attirer plus de clients. Pouvons-nous en parler ?"],
  [/^\/services\/communication/, "Bonjour ACP, j'aimerais améliorer ma communication et ma visibilité en ligne."],
  [/^\/services\/creation-web/, "Bonjour ACP, j'ai un projet de site web ou d'application."],
  [/^\/services\/automatisation/, "Bonjour ACP, je souhaite automatiser une partie de mon activité."],
  [/^\/services\/conseil/, "Bonjour ACP, je souhaite être accompagné dans la transformation de mon entreprise."],
  [/^\/devis/, "Bonjour ACP, je souhaite obtenir un devis."],
  [/^\/audit-gratuit/, "Bonjour ACP, je souhaite des informations sur l'audit gratuit."],
];

/** Bouton WhatsApp flottant. Masqué tant qu'aucun numéro n'est configuré : pas de faux contact. */
export function WhatsAppButton({ number }: { number: string | null }) {
  const pathname = usePathname();
  const message = messages.find(([re]) => re.test(pathname))?.[1] ?? "Bonjour ACP, je souhaite échanger sur mon projet.";
  const href = whatsappHref(number, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-event="whatsapp_click"
      aria-label="Écrire à ACP sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] border-nuit bg-signal text-nuit shadow-[3px_3px_0_var(--color-nuit)] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="currentColor">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.07.9.92-2.99-.2-.31a8.2 8.2 0 1 1 6.82 3.72Zm4.5-6.13c-.25-.12-1.47-.72-1.7-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07c0 1.22.89 2.4 1.01 2.57.13.16 1.75 2.67 4.24 3.75 1.57.68 2.19.74 2.98.62.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.11-.22-.17-.47-.3Z" />
      </svg>
    </a>
  );
}
