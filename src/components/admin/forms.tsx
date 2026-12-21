"use client";

import { createContext, startTransition, use, useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

export function ActionForm({ action, children, submitLabel, successLabel = "Enregistré.", className = "" }: { action: Action; children: React.ReactNode; submitLabel: string; successLabel?: string; className?: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    // Soumission manuelle : React ne réinitialise pas le formulaire, la saisie est conservée en cas d'erreur.
    <form
      className={className}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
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

export function TextArea({ name, label, defaultValue, rows = 4, hint, required }: { name: string; label: string; defaultValue?: string | null; rows?: number; hint?: string; required?: boolean }) {
  const errors = use(FieldErrors);
  const err = errors[name];
  const id = `f-${name}`;
  return (
    <div className="sm:col-span-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}{required && <span className="text-red-700"> *</span>}</label>
      <textarea id={id} name={name} rows={rows} defaultValue={defaultValue ?? ""} aria-invalid={err ? true : undefined} aria-describedby={err || hint ? `${id}-d` : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-bleu ${err ? "border-red-600" : "border-trait"}`} />
      {(err || hint) && <p id={`${id}-d`} className={`mt-1 text-xs ${err ? "text-red-700" : "text-ardoise"}`}>{err ?? hint}</p>}
    </div>
  );
}

export function Select({ name, label, defaultValue, options, hint }: { name: string; label: string; defaultValue?: string | null; options: { value: string; label: string }[]; hint?: string }) {
  const errors = use(FieldErrors);
  const err = errors[name];
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <select id={id} name={name} defaultValue={defaultValue ?? options[0]?.value} className="mt-1.5 w-full rounded-xl border border-trait bg-white px-3 py-2.5 text-[0.95rem] outline-none focus:border-bleu">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {(err || hint) && <p className={`mt-1 text-xs ${err ? "text-red-700" : "text-ardoise"}`}>{err ?? hint}</p>}
    </div>
  );
}

export function Check({ name, label, defaultChecked, hint, value = "on" }: { name: string; label: string; defaultChecked?: boolean; hint?: string; value?: string }) {
  const errors = use(FieldErrors);
  const err = errors[name];
  return (
    <div>
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-[var(--color-bleu)]" />
        <span><span className="font-medium">{label}</span>{hint && <span className="block text-xs text-ardoise">{hint}</span>}</span>
      </label>
      {err && <p className="mt-1 text-xs text-red-700">{err}</p>}
    </div>
  );
}
