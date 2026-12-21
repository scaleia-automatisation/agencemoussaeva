/** Logotype provisoire ACP : le mot « ACP » posé sur l'horizon, le point de croissance au-dessus.
 *  À remplacer par le logo officiel dès qu'il est fourni (paramètre administrable au Bloc 2). */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-2 ${className}`}>
      <svg viewBox="0 0 30 22" className="h-[22px] w-[30px] shrink-0" aria-hidden="true">
        <path d="M1 20.5 H29" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        <path d="M3 20.5 C 12 20.5, 16 14, 22.5 6.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="24.5" cy="4.2" r="3" fill="#FF7A45" />
      </svg>
      <span className="text-[1.35rem] font-bold leading-none tracking-[-0.05em]">ACP</span>
    </span>
  );
}
