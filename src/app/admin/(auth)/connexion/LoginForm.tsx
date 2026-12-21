"use client";

import { useActionState } from "react";
import { connexion } from "@/app/admin/actions";

export function LoginForm({ suite }: { suite?: string }) {
  const [state, action, pending] = useActionState(connexion, undefined);
  const input = "mt-1.5 w-full rounded-xl border border-trait-nuit bg-white/[0.04] px-4 py-3 text-white outline-none focus:border-signal";
  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="suite" value={suite ?? ""} />
      <div>
        <label htmlFor="email" className="text-sm text-sable">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm text-sable">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      {state?.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-light w-full disabled:opacity-60">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
