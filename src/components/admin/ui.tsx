import Link from "next/link";

export const card = "rounded-2xl border border-trait bg-white p-6 sm:p-8";
export const grid = "mt-6 grid gap-4 sm:grid-cols-2";

export function PageTitle({ title, text, back, action }: { title: string; text?: string; back?: { href: string; label: string }; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && <Link href={back.href} className="link text-sm text-ardoise">{back.label}</Link>}
        <h1 className="mt-1 text-3xl">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-ardoise">{text}</p>}
      </div>
      {action && <Link href={action.href} className="btn btn-primary !min-h-0 !py-2.5">{action.label}</Link>}
    </div>
  );
}

export function Badge({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs ${on ? "bg-emerald-50 text-emerald-800" : "bg-brume text-ardoise"}`}>{on ? yes : no}</span>;
}
