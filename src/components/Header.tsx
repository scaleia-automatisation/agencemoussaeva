"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { mainNav, routes, type ServicesMenu } from "@/lib/nav";

/** Pages dont l'en-tête démarre sur un fond sombre (hero ou bandeau de page). */
export function Header({ servicesMenu }: { servicesMenu: ServicesMenu }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setServicesOpen(false);
    const onClick = (e: MouseEvent) => { if (!servicesRef.current?.contains(e.target as Node)) setServicesOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [servicesOpen]);

  const solid = scrolled || menuOpen;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        solid ? "bg-nuit/85 shadow-[0_1px_0_var(--color-trait-nuit)] backdrop-blur-xl" : "bg-transparent"
      } on-dark text-white`}
    >
      <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="rounded-md" aria-label="ACP, retour à l'accueil">
          <Logo />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          <div ref={servicesRef} className="relative">
            <button
              type="button"
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] transition-colors hover:text-white ${isActive(routes.services) ? "text-white" : "text-white/75"}`}
              aria-expanded={servicesOpen}
              aria-controls="menu-services"
              onClick={() => setServicesOpen((v) => !v)}
            >
              Services
              <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`} aria-hidden="true">
                <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </svg>
            </button>
            <div
              id="menu-services"
              hidden={!servicesOpen}
              className="absolute left-1/2 top-full mt-3 w-[min(56rem,90vw)] -translate-x-[30%] rounded-2xl border border-trait-nuit bg-nuit/95 p-2 shadow-2xl backdrop-blur-xl"
            >
              <div className="grid grid-cols-3 gap-1">
                {servicesMenu.map(({ pole, links }) => (
                  <div key={pole.id} className="rounded-xl p-5 transition-colors hover:bg-white/[0.04]">
                    <p className="text-sm text-sable">Pôle {pole.index}</p>
                    <p className="mt-1 font-semibold text-white">{pole.name}</p>
                    <p className="mt-2 text-sm leading-snug text-sable">{pole.promise}</p>
                    <ul className="mt-4 space-y-1 border-t border-trait-nuit pt-4">
                      {links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="block rounded-md py-1.5 text-[0.95rem] text-white/85 hover:text-signal">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-trait-nuit px-5 py-4">
                <p className="text-sm text-sable">Vous ne savez pas par où commencer ? L'audit gratuit vous oriente.</p>
                <div className="flex shrink-0 gap-4 text-sm font-semibold">
                  <Link href={routes.services} className="link text-white">Tous les services</Link>
                  <Link href={routes.audit} className="link text-signal">Audit gratuit</Link>
                </div>
              </div>
            </div>
          </div>
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-[0.95rem] transition-colors hover:text-white ${isActive(item.href) ? "text-white" : "text-white/75"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href={routes.quote} className="btn btn-primary hidden !min-h-0 !py-2.5 !px-5 sm:inline-flex">
            Demander un devis
          </Link>
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${menuOpen ? "rotate-45" : "-translate-y-[4px]"}`} />
            <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${menuOpen ? "-rotate-45" : "translate-y-[4px]"}`} />
          </button>
        </div>
      </div>

      {/* Menu mobile plein écran */}
      <div id="menu-mobile" hidden={!menuOpen} className="h-[calc(100dvh-4.5rem)] overflow-y-auto bg-nuit lg:hidden">
        <nav aria-label="Navigation mobile" className="shell pb-10 pt-4">
          {servicesMenu.map(({ pole, links }) => (
            <div key={pole.id} className="border-b border-trait-nuit py-5">
              <p className="text-sm text-sable">{pole.name}</p>
              <ul className="mt-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-2 text-lg font-medium">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <ul className="py-4">
            {[{ label: "Tous les services", href: routes.services }, ...mainNav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block py-2.5 text-2xl font-semibold tracking-tight">{item.label}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-3">
            <Link href={routes.quote} className="btn btn-primary">Demander un devis</Link>
            <Link href={routes.audit} className="btn btn-ghost">Réaliser mon audit gratuit</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
