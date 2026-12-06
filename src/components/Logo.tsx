/** The mark: a clock with a reset arrow. Geometry shared with the favicon and app icons (src/app/icon.svg). */
export const MARK = {
  arc: "M20.32 8.38A9.2 9.2 0 1 1 10.34 9.25",
  head: "M13.96 6.42L7.15 6.15L12.57 13.09Z",
  hands: "M16 16.5V11.2M16 16.5h4",
};

/** Ring in the accent colour, hands in the current text colour, so it works on dark, light and the category banners. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d={MARK.arc} fill="none" stroke="var(--accent)" strokeWidth="3.4" strokeLinecap="round" />
      <path d={MARK.head} fill="var(--accent)" stroke="var(--accent)" strokeWidth="1" strokeLinejoin="round" />
      <path d={MARK.hands} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
