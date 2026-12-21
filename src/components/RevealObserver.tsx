"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Active les apparitions [data-reveal] et tracés [data-draw] à l'entrée dans l'écran. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='in']), [data-draw]:not([data-draw='in'])");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          if (el.hasAttribute("data-reveal")) el.dataset.reveal = "in";
          if (el.hasAttribute("data-draw")) el.dataset.draw = "in";
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
