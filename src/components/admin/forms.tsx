"use client";

import { createContext, use, useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

export function ActionForm({ action, children, submitLabel, successLabel = "Enregistré.", className = "" }: { action: Action; children: React.ReactNode; submitLabel: string; successLabel?: string; className?: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className} noValidate>
      <FieldErrorsContext value={state?.fieldErrors ?? {}}>{children}</FieldErrorsContext>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-primary !min-h-0 !py-2.5 disabled:opacity-60">
          {pending ? "Enregistrement…" : submitLabel}
        </button>
        <p role="status" aria-live="polite" className={`text-sm ${state?.error ? "text-red-700" : "text-emerald-700"}`}>
          {state?.error ?? (state?.ok ? successLabel : "")}
        </p>
      </div>
    </form>
  );
}

const FieldErrors = createContext<Record<string, string>>({});
function FieldErrorsContext({ value, children }: { value: Record<string, string>; children: React.ReactNode }) {
  return <FieldErrors value={value}>{children}</FieldErrors>;
}

export function Field({ name, label, defaultValue, type = "text", hint, required }: { name: string; label: string; defaultValue?: string | null; type?: string; hint?: string; required?: boolean }) {
  const errors = use(FieldErrors);
  const err = errors[name];
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}{required && <span className="text-red-700"> *</span>}</label>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        aria-invalid={err ? true : undefined}
        aria-describedby={err || hint ? `${id}-d` : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-[0.95rem] outline-none transition-colors focus:border-bleu ${err ? "border-red-600" : "border-trait"}`}
      />
      {(err || hint) && <p id={`${id}-d`} className={`mt-1 text-xs ${err ? "text-red-700" : "text-ardoise"}`}>{err ?? hint}</p>}
    </div>
  );
}
