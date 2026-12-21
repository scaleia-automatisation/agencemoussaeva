import Link from "next/link";

export function SectionHead({ id, title, text, link }: { id: string; title: string; text?: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 id={id} className="h-section max-w-[16ch]">{title}</h2>
        {text && <p className="lede measure mt-5 text-ardoise">{text}</p>}
      </div>
      {link && <Link href={link.href} className="link shrink-0 font-semibold text-bleu">{link.label}</Link>}
    </div>
  );
}
