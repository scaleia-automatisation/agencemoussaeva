import { siFacebook, siInstagram, siTiktok, siYoutube } from "simple-icons";

const chemins: Record<string, string> = {
  Facebook: siFacebook.path,
  Instagram: siInstagram.path,
  TikTok: siTiktok.path,
  YouTube: siYoutube.path,
};

/** Pictogramme monochrome d'un réseau social (LinkedIn dessiné à la main : absent de simple-icons). */
export function SocialIcon({ reseau, className = "h-5 w-5" }: { reseau: string; className?: string }) {
  if (reseau === "LinkedIn") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
        <rect x="1" y="1" width="22" height="22" rx="4" />
        <g fill="var(--color-nuit)">
          <rect x="5" y="9.5" width="3" height="9" />
          <circle cx="6.5" cy="6.3" r="1.75" />
          <path d="M10.5 9.5h2.9v1.3c.5-.9 1.6-1.6 3.1-1.6 2.6 0 3.5 1.6 3.5 4.2v5.1h-3v-4.5c0-1.2-.3-2.1-1.5-2.1s-2 .9-2 2.2v4.4h-3z" />
        </g>
      </svg>
    );
  }
  const d = chemins[reseau];
  if (!d) return null;
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor"><path d={d} /></svg>;
}
