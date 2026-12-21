/** Souligne un mot d'un trait tracé à la main, en cyan signal. Le trait se dessine une fois à l'ouverture. */
export function Scribble({ children }: { children: React.ReactNode }) {
  return (
    <span className="scribble">
      {children}
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M4 16 C 60 6, 140 4, 296 10 M 30 20 C 110 13, 200 12, 270 15"
          fill="none"
          stroke="#FF7A45"
          strokeWidth="5"
          strokeLinecap="round"
          className="anim-draw"
          style={{ ["--len" as string]: 620 }}
        />
      </svg>
    </span>
  );
}
