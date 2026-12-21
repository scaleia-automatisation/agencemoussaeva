"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function AdminNav({ sections }: { sections: { slug: string; label: string; bloc?: number }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Administration" className="px-3 pb-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-menu" className="mx-3 mb-2 rounded-full border border-trait-nuit px-4 py-2 text-sm lg:hidden">
        {open ? "Fermer le menu" : "Menu"}
      </button>
      <ul id="admin-menu" className={`${open ? "block" : "hidden"} space-y-0.5 lg:block`}>
        {sections.map((s) => {
          const href = s.slug ? `/admin/${s.slug}` : "/admin";
          const active = s.slug ? pathname.startsWith(href) : pathname === "/admin";
          return (
            <li key={s.slug}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-[0.93rem] transition-colors ${active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
                {s.label}
                {s.bloc && <span className="text-[0.7rem] text-sable">Bloc {s.bloc}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
