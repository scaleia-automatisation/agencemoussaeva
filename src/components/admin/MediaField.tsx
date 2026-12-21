"use client";

import { useState, useTransition } from "react";
import { televerser } from "@/app/admin/catalogue-actions";

/** Champ média : téléverse le fichier (contrôlé côté serveur) et conserve son URL publique. */
export function MediaField({ name, label, defaultValue, accept = "image/png,image/jpeg,image/webp,image/avif,image/svg+xml", kind = "image" }: { name: string; label: string; defaultValue?: string | null; accept?: string; kind?: "image" | "pdf" }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const id = `f-${name}`;
  return (
    <div className="sm:col-span-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input type="hidden" name={name} value={url} />
      <div className="mt-1.5 flex flex-wrap items-center gap-4">
        {url && kind === "image" && <img src={url} alt="" className="h-16 w-16 rounded-xl border border-trait bg-brume object-contain" />}
        {url && kind === "pdf" && <input readOnly value={url} aria-label="Lien du document à copier" onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-trait bg-brume px-2 py-1.5 text-xs sm:w-96" />}
        <input id={id} type="file" accept={accept} disabled={pending} className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brume file:px-4 file:py-2"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const fd = new FormData(); fd.append("fichier", f); fd.append("type", kind);
            setError("");
            start(async () => {
              const r = await televerser(fd);
              if (r.error) setError(r.error); else setUrl(r.url!);
            });
          }} />
        {url && <button type="button" onClick={() => setUrl("")} className="link text-sm text-ardoise">Retirer</button>}
      </div>
      <p role="status" className={`mt-1 text-xs ${error ? "text-red-700" : "text-ardoise"}`}>{pending ? "Téléversement…" : error || (kind === "image" ? "PNG, JPEG, WebP, AVIF ou SVG, 5 Mo maximum." : "PDF, 10 Mo maximum.")}</p>
    </div>
  );
}
