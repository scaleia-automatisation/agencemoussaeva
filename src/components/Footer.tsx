import Link from "next/link";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";
import { site } from "@/config/site";
import type { SiteSettings } from "@/lib/settings";
import { legalNav, mainNav, routes, type ServicesMenu } from "@/lib/nav";

export function Footer({ settings, servicesMenu }: { settings: SiteSettings; servicesMenu: ServicesMenu }) {
  const c = settings.contact;
  const place = [c.street, c.city, c.country].filter(Boolean).join(", ");
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark bg-nuit text-white">
      <div className="shell pb-10 pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sable">{site.legalName}. {site.signatureSecondary}</p>
            <address className="mt-8 space-y-1.5 not-italic text-white/85">
              {place && <p>{place}</p>}
              {c.phone && <p><a className="link" href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></p>}
              {c.email && <p><a className="link" href={`mailto:${c.email}`}>{c.email}</a></p>}
              {c.openingHours && <p className="text-sable">{c.openingHours}</p>}
            </address>
            {settings.social.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-3">
                {settings.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (nouvel onglet)`} title={s.label}
                      className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-white/25 text-white/85 transition-colors hover:border-signal hover:bg-signal hover:text-nuit">
                      <SocialIcon reseau={s.label} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {servicesMenu.map(({ pole, links }) => (
              <div key={pole.id}>
                <p className="font-semibold">{pole.name}</p>
                <ul className="mt-4 space-y-2.5 text-[0.95rem] text-sable">
                  {links.map((l) => (
                    <li key={l.href}><Link className="hover:text-white" href={l.href}>{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="font-semibold">ACP</p>
              <ul className="mt-4 space-y-2.5 text-[0.95rem] text-sable">
                <li><Link className="hover:text-white" href={routes.services}>Nos services</Link></li>
                {mainNav.map((l) => (
                  <li key={l.href}><Link className="hover:text-white" href={l.href}>{l.label}</Link></li>
                ))}
                <li><Link className="hover:text-white" href={routes.audit}>Audit gratuit</Link></li>
                <li><Link className="hover:text-white" href={routes.quote}>Demande de devis</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="horizon mt-16 text-white" />
        <div className="mt-6 flex flex-col gap-4 text-sm text-sable md:flex-row md:items-center md:justify-between">
          <p>© {year} {site.name}, {site.legalName}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalNav.map((l) => (
              <li key={l.href}><Link className="hover:text-white" href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
