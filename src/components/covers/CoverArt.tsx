import type { CSSProperties, ReactNode } from "react";
import { categoryStyle } from "@/lib/categories";

export interface CoverGame {
  slug: string;
  name: string;
  category: string;
}

const INK = "#0c1a1d";
const CREAM = "#f6efdd";
const step = (i: number, extra: Record<string, string> = {}) =>
  ({ "--i": i, ...extra }) as CSSProperties;

function WordCover() {
  const words = ["DAILY", "TIMER", "RESET"];
  const fills = ["#fff3cf", "#f0693c", "#2a9d83"];
  const pattern = [
    [0, 0, 1, 0, 0],
    [1, 0, 0, 2, 1],
    [2, 2, 2, 2, 2],
  ];
  return (
    <>
      {words.map((word, r) =>
        [...word].map((ch, c) => (
          <g key={`${r}${c}`} className="cv-flip" style={step(r * 5 + c)}>
            <rect x={17 + c * 34} y={47 + r * 38} width="30" height="34" rx="5" fill={fills[pattern[r]?.[c] ?? 0]} />
            <text x={32 + c * 34} y={72 + r * 38} textAnchor="middle" className="cv-type" fontSize="20" fill={INK}>
              {ch}
            </text>
          </g>
        )),
      )}
    </>
  );
}

function GlobeCover({ id }: { id: string }) {
  const land =
    "M0 70q18-22 38-12t30 4q10 16-6 28t-14 30q-12 8-18-10T4 92zM92 96q16-14 34-4t12 30q-14 22-26 18t-12-22zM118 44q16-10 30 0t-2 18q-22 4-28-18z";
  return (
    <>
      <clipPath id={id}>
        <circle cx="100" cy="102" r="70" />
      </clipPath>
      <circle cx="100" cy="102" r="70" fill="#c9f1e4" />
      <g clipPath={`url(#${id})`}>
        <g className="cv-spin" fill="#147a66">
          <path d={land} transform="translate(26 4)" />
          <path d={land} transform="translate(186 4)" />
          <path d={land} transform="translate(-134 4)" />
        </g>
        <g fill="none" stroke={INK} strokeWidth="2" opacity=".3">
          <ellipse cx="100" cy="102" rx="28" ry="70" />
          <path d="M100 32v140M30 102h140M40 66h120M40 138h120" />
        </g>
      </g>
      <circle cx="100" cy="102" r="70" fill="none" stroke={INK} strokeWidth="4" />
      <g className="cv-drop" style={step(6)}>
        <path d="M122 92c-16-20-20-28-20-36a20 20 0 0 1 40 0c0 8-4 16-20 36z" fill="#f0543a" stroke={INK} strokeWidth="4" />
        <circle cx="122" cy="56" r="7" fill={CREAM} />
      </g>
    </>
  );
}

function GroupCover() {
  const rows = ["#ffd35a", "#59c3a5", "#86a9ff", "#f0693c"];
  const from = [9, 2, 15, 4, 0, 11, 6, 13, 3, 14, 8, 1, 12, 7, 10, 5];
  return (
    <>
      {from.map((f, i) => {
        const c = i % 4;
        const r = Math.floor(i / 4);
        const dx = ((f % 4) - c) * 42;
        const dy = (Math.floor(f / 4) - r) * 36;
        return (
          <g key={i} className="cv-sort" style={step(r, { "--dx": `${dx}px`, "--dy": `${dy}px` })}>
            <rect x={18 + c * 42} y={30 + r * 36} width="38" height="32" rx="6" fill={rows[r]} />
            <rect x={26 + c * 42} y={43 + r * 36} width={14 + ((i * 7) % 9)} height="6" rx="3" fill={INK} />
          </g>
        );
      })}
    </>
  );
}

function BandCover() {
  const heights = [58, 96, 74, 124, 88, 50];
  const fills = [INK, "#fff3cf", "#ffc83d", INK, "#fff3cf", "#ffc83d"];
  return (
    <>
      {heights.map((h, i) => (
        <g key={i} className="cv-bar" style={step(i)}>
          <rect x={22 + i * 27} y={164 - h} width="21" height={h} rx="6" fill={fills[i]} />
          <circle cx={32.5 + i * 27} cy={164 - h + 13} r="4" fill={fills[i] === INK ? CREAM : INK} />
        </g>
      ))}
      <path d="M18 172h164" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function QueenCover() {
  const fills = ["#ffd35a", "#f4a7c0", "#59c3a5", "#f6efdd", "#f0693c"];
  const regions = [0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 2, 2, 4, 4, 3, 2, 4, 4, 4, 3];
  const queens = [1, 3, 0, 4, 2];
  return (
    <>
      {regions.map((z, i) => (
        <rect key={i} x={22 + (i % 5) * 31.5} y={22 + Math.floor(i / 5) * 31.5} width="30" height="30" rx="4" fill={fills[z]} />
      ))}
      {queens.map((c, r) => (
        <path
          key={r}
          className="cv-drop"
          style={step(r * 2)}
          d="M6 22 4 9l6 5 5-8 5 8 6-5-2 13z"
          transform={`translate(${22 + c * 31.5} ${23 + r * 31.5})`}
          fill={INK}
        />
      ))}
    </>
  );
}

function CrypticCover() {
  return (
    <>
      <g fill={INK}>
        <rect x="20" y="38" width="120" height="9" rx="4" />
        <rect x="20" y="56" width="74" height="9" rx="4" />
      </g>
      <rect className="cv-grow" x="102" y="54" width="58" height="13" rx="4" fill="#f0543a" />
      {[..."CLUED"].map((ch, i) => (
        <g key={ch}>
          <rect x={20 + i * 32} y="96" width="32" height="46" fill="#fffdf5" stroke={INK} strokeWidth="4" />
          <text x={36 + i * 32} y="128" textAnchor="middle" className="cv-type cv-pop" style={step(i * 2 + 3)} fontSize="24" fill={INK}>
            {ch}
          </text>
        </g>
      ))}
      <path d="M20 164h160" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="10 12" />
    </>
  );
}

const motifs: ReactNode[] = [
  <path key="a" d="M0 200 200 0v200z" />,
  <g key="b" fill="none" stroke={INK} strokeWidth="16">
    <circle cx="100" cy="100" r="60" />
    <circle cx="100" cy="100" r="100" />
  </g>,
  <path key="c" d="M0 0h50v50H0zM100 0h50v50h-50zM50 50h50v50H50zM150 50h50v50h-50zM0 100h50v50H0zM100 100h50v50h-50zM50 150h50v50H50zM150 150h50v50h-50z" />,
  <path key="d" d="M20 200V120h30v80zM65 200V70h30v130zM110 200V100h30v100zM155 200V40h30v160z" />,
];

/** Shared art for games that don't have a custom cover yet. */
function TemplateCover({ game }: { game: CoverGame }) {
  const seed = [...game.slug].reduce((n, ch) => n + ch.charCodeAt(0), 0) % motifs.length;
  const initial = game.name.replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase();
  return (
    <>
      <g opacity=".14" fill={INK}>
        {motifs[seed]}
      </g>
      <text x="100" y="136" textAnchor="middle" className="cv-type cv-pop" style={step(0)} fontSize="104" fill={INK}>
        {initial}
      </text>
    </>
  );
}

const custom: Record<string, (props: { id: string }) => ReactNode> = {
  wordle: WordCover,
  globle: GlobeCover,
  connections: GroupCover,
  bandle: BandCover,
  queens: QueenCover,
  "minute-cryptic": CrypticCover,
};

/** `scope` keeps SVG ids unique when the same cover appears twice on a page. */
export function CoverArt({ game, scope = "c" }: { game: CoverGame; scope?: string }) {
  const Art = custom[game.slug];
  return (
    <svg viewBox="0 0 200 200" className="cover-art" style={{ background: categoryStyle(game.category).bg }} aria-hidden="true">
      {Art ? <Art id={`${scope}-${game.slug}`} /> : <TemplateCover game={game} />}
    </svg>
  );
}
