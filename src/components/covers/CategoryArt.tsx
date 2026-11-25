import type { CSSProperties, ReactNode } from "react";
import type { CoverGame } from "./CoverArt";

const INK = "#0c1a1d";
const CREAM = "#fff6df";
const RED = "#e8502f";
const TEAL = "#1f8f78";
const GOLD = "#ffd35a";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Small seeded generator: the same game always gets the same drawing. */
function rng(slug: string) {
  let s = [...slug].reduce((n, ch) => (Math.imul(n, 31) + ch.charCodeAt(0)) | 0, 7);
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
}

interface ArtProps {
  letters: string;
  rand: () => number;
}

function Letter({ x, y, size, children, fill = INK }: { x: number; y: number; size: number; children: ReactNode; fill?: string }) {
  return (
    <text x={x} y={y + size * 0.36} textAnchor="middle" fontSize={size} fill={fill} className="cv-type">
      {children}
    </text>
  );
}

const Word = ({ letters, rand }: ArtProps) => {
  const chars = [...letters.slice(0, 4)];
  const w = chars.length > 3 ? 64 : 76;
  const across = chars.length > 3 ? 2 : chars.length;
  const size = across === 3 ? 54 : w;
  const fills = [CREAM, INK, RED, CREAM].sort(() => rand() - 0.5);
  const left = 100 - (across * (size + 8) - 8) / 2;
  const top = across === 2 && chars.length === 4 ? 100 - size - 4 : 100 - size / 2;
  return chars.map((ch, i) => {
    const x = left + (i % across) * (size + 8);
    const y = top + Math.floor(i / across) * (size + 8);
    const fill = fills[i % 4] ?? CREAM;
    return (
      <g key={i} transform={`rotate(${(rand() - 0.5) * 16} ${x + size / 2} ${y + size / 2})`}>
        <g className="cv-flip" style={step(i * 2)}>
          <rect x={x} y={y} width={size} height={size} rx="11" fill={fill} />
          <Letter x={x + size / 2} y={y + size / 2} size={size * 0.6} fill={fill === INK ? CREAM : INK}>
            {ch}
          </Letter>
        </g>
      </g>
    );
  });
};

const Grouping = ({ letters, rand }: ArtProps) => {
  const fills = [INK, CREAM, RED, TEAL];
  return (
    <>
      {[0, 1, 2, 3].map((q) =>
        Array.from({ length: 4 }, (_, i) => {
          const cx = 56 + (q % 2) * 88 + (i % 2 ? 17 : -17) + (rand() - 0.5) * 6;
          const cy = 56 + Math.floor(q / 2) * 88 + (i > 1 ? 17 : -17) + (rand() - 0.5) * 6;
          return <circle key={`${q}${i}`} className="cv-pop" style={step(q * 2 + i)} cx={cx} cy={cy} r="14" fill={fills[q]} />;
        }),
      )}
      <circle cx="100" cy="100" r="30" fill={GOLD} />
      <Letter x={100} y={100} size={34}>{letters[0]}</Letter>
    </>
  );
};

const Geography = ({ letters, rand }: ArtProps) => {
  const px = 62 + rand() * 70;
  const py = 84 + rand() * 26;
  const flip = rand() > 0.5 ? -1 : 1;
  return (
    <>
      <g transform={flip < 0 ? "translate(200 0) scale(-1 1)" : undefined}>
        <path d="M0 128q36-34 72-14t70-16 58 6v96H0z" fill={TEAL} />
        <path d="M0 162q40-26 80-8t120-20v66H0z" fill={INK} opacity=".35" />
        <g fill="none" stroke={CREAM} strokeWidth="3" opacity=".55">
          <path d="M-10 48q50-26 96-2t124-12M-10 74q50-26 96-2t124-12" />
        </g>
      </g>
      <path d={`M${px} ${py + 68}Q${200 - px} 196 ${px > 98 ? 20 : 180} 178`} fill="none" stroke={CREAM} strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" />
      <g className="cv-drop" style={step(2)}>
        <path d={`M${px} ${py + 66}c-30-36-38-50-38-66a38 38 0 0 1 76 0c0 16-8 30-38 66z`} fill={RED} stroke={INK} strokeWidth="5" />
        <circle cx={px} cy={py} r="23" fill={CREAM} />
        <Letter x={px} y={py} size={27}>{letters[0]}</Letter>
      </g>
    </>
  );
};

const Numbers = ({ letters, rand }: ArtProps) => {
  const ops = ["M-18 0h36M0-18v36", "M-18 0h36", "M-13-13 13 13M13-13-13 13", "M-18-8h36M-18 8h36"];
  const spot = Math.floor(rand() * 4);
  return ops.map((d, i) => {
    const cx = 56 + (i % 2) * 88;
    const cy = 56 + Math.floor(i / 2) * 88;
    const dark = (i + Math.floor(i / 2)) % 2 === 0;
    return (
      <g key={d} className="cv-flip" style={step(i * 3)}>
        <rect x={cx - 39} y={cy - 39} width="78" height="78" rx="14" fill={i === spot ? GOLD : dark ? INK : CREAM} />
        {i === spot ? (
          <Letter x={cx} y={cy} size={48}>{letters[0]}</Letter>
        ) : (
          <path d={d} transform={`translate(${cx} ${cy})`} stroke={dark ? CREAM : INK} strokeWidth="10" strokeLinecap="round" />
        )}
      </g>
    );
  });
};

const Logic = ({ letters, rand }: ArtProps) => (
  <>
    <rect x="26" y="26" width="148" height="148" rx="12" fill={CREAM} />
    {Array.from({ length: 25 }, (_, i) => {
      const r = Math.floor(i / 5);
      const centre = i === 12;
      const on = rand() > 0.6;
      if (!on && !centre) return null;
      return <rect key={i} className="cv-pop" style={step(r + (i % 5))} x={30 + (i % 5) * 28.4} y={30 + r * 28.4} width="26" height="26" rx="5" fill={centre ? GOLD : rand() > 0.25 ? INK : RED} />;
    })}
    <Letter x={100} y={100} size={21}>{letters[0]}</Letter>
  </>
);

const Spatial = ({ letters }: ArtProps) => (
  <>
    <path d="M40 160V52a12 12 0 0 1 24 0v84a12 12 0 0 0 24 0V52a12 12 0 0 1 24 0v84a12 12 0 0 0 24 0V40h24" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
    <circle className="cv-pop" style={step(0)} cx="40" cy="160" r="20" fill={RED} />
    <circle className="cv-pop" style={step(4)} cx="162" cy="42" r="24" fill={GOLD} />
    <Letter x={162} y={42} size={28}>{letters[0]}</Letter>
  </>
);

const Crossword = ({ letters, rand }: ArtProps) => {
  const row = 1 + Math.floor(rand() * 3);
  return Array.from({ length: 25 }, (_, i) => {
    const r = Math.floor(i / 5);
    const c = i % 5;
    const ch = r === row ? letters[c] : undefined;
    const dark = r !== row && rand() > 0.62;
    return (
      <g key={i}>
        <rect x={25 + c * 30} y={25 + r * 30} width="30" height="30" fill={dark ? INK : CREAM} stroke={INK} strokeWidth="3" />
        {ch && (
          <g className="cv-pop" style={step(c * 2)}>
            <Letter x={40 + c * 30} y={40 + r * 30} size={18}>{ch}</Letter>
          </g>
        )}
      </g>
    );
  });
};

const History = ({ letters, rand }: ArtProps) => {
  const spots = [30, 68, 132, 170].map((x) => x + (rand() - 0.5) * 12);
  return (
    <>
      <path d="M14 126h172" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      {spots.map((x, i) => (
        <rect key={i} className="cv-bar" style={step(i)} x={x - 8} y={126 - 26 - rand() * 30} width="16" height="26" rx="4" fill={i % 2 ? CREAM : RED} />
      ))}
      <g className="cv-drop" style={step(3)}>
        <rect x="66" y="34" width="68" height="72" rx="6" fill={CREAM} stroke={INK} strokeWidth="5" />
        <Letter x={100} y={70} size={44}>{letters[0]}</Letter>
        <path d="M100 108v34" stroke={INK} strokeWidth="5" />
      </g>
      <path d="M30 164h60M30 180h110" stroke={INK} strokeWidth="6" strokeLinecap="round" opacity=".35" />
    </>
  );
};

const Trivia = ({ letters, rand }: ArtProps) => {
  const left = rand() > 0.5;
  return (
    <g transform={left ? undefined : "translate(200 0) scale(-1 1)"}>
      <g className="cv-pop" style={step(0)}>
        <path d="M96 92h70a12 12 0 0 1 12 12v46a12 12 0 0 1-12 12h-8l6 24-30-24H96a12 12 0 0 1-12-12v-46a12 12 0 0 1 12-12z" fill={INK} />
        {[110, 131, 152].map((x) => <circle key={x} cx={x} cy="127" r="7" fill={CREAM} />)}
      </g>
      <g className="cv-pop" style={step(3)}>
        <path d="M36 24h92a14 14 0 0 1 14 14v62a14 14 0 0 1-14 14H74l-34 28 6-28H36a14 14 0 0 1-14-14V38a14 14 0 0 1 14-14z" fill={CREAM} stroke={INK} strokeWidth="5" />
        <g transform={left ? undefined : "translate(164 0) scale(-1 1)"}>
          <Letter x={82} y={69} size={58}>{letters[0]}</Letter>
        </g>
      </g>
    </g>
  );
};

const Music = ({ letters, rand }: ArtProps) => {
  const label = [GOLD, CREAM, "#59c3a5"][Math.floor(rand() * 3)];
  return (
    <>
      <g className="cv-turn">
        <circle cx="96" cy="104" r="74" fill={INK} />
        <g fill="none" stroke={CREAM} opacity=".28" strokeWidth="2">
          <circle cx="96" cy="104" r="62" />
          <circle cx="96" cy="104" r="52" />
          <path d="M96 42a62 62 0 0 1 54 32M96 166a62 62 0 0 1-54-32" strokeWidth="7" />
        </g>
        <circle cx="96" cy="104" r="38" fill={label} />
        <Letter x={96} y={104} size={40}>{letters[0]}</Letter>
      </g>
      <path d="M178 18v66l-38 30" fill="none" stroke={CREAM} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="178" cy="22" r="13" fill={RED} />
    </>
  );
};

const Movies = ({ letters, rand }: ArtProps) => {
  const tilt = 8 + rand() * 12;
  return (
    <>
      <rect x="26" y="78" width="148" height="98" rx="10" fill={INK} />
      <rect x="38" y="92" width="124" height="72" rx="4" fill={CREAM} />
      <Letter x={100} y={128} size={52}>{letters[0]}</Letter>
      <g transform={`rotate(${-tilt} 30 74)`}>
        <g className="cv-clap">
          <rect x="26" y="46" width="148" height="28" rx="6" fill={INK} />
          <path d="M40 46h20l-14 28H26zM84 46h20L90 74H70zM128 46h20l-14 28h-20z" fill={CREAM} />
        </g>
      </g>
    </>
  );
};

const Sports = ({ letters, rand }: ArtProps) => {
  const trim = [RED, GOLD, "#7fa8ff"][Math.floor(rand() * 3)];
  return (
    <>
      <path d="M0 172h200M100 172v28" stroke={INK} strokeWidth="5" opacity=".4" />
      <g className="cv-pop" style={step(1)}>
        <path d="M70 28q30 22 60 0l46 24-18 42-20-8v78H62V86l-20 8-18-42z" fill={CREAM} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M62 138h76v26H62z" fill={trim} />
        <path d="M70 28q30 22 60 0" fill="none" stroke={trim} strokeWidth="9" />
        <Letter x={100} y={98} size={54}>{letters[0]}</Letter>
      </g>
    </>
  );
};

const Visual = ({ letters, rand }: ArtProps) => {
  const fills = [GOLD, RED, TEAL, INK, "#7fa8ff", CREAM];
  return (
    <>
      <rect x="22" y="22" width="156" height="156" rx="10" fill={INK} />
      <rect x="34" y="34" width="132" height="132" fill={CREAM} />
      {Array.from({ length: 36 }, (_, i) => {
        const c = i % 6;
        const r = Math.floor(i / 6);
        return c + r < 5 || rand() > 0.75 ? <rect key={i} className="cv-pop" style={step(c + r)} x={34 + c * 22} y={34 + r * 22} width="22" height="22" fill={fills[Math.floor(rand() * 6)]} /> : null;
      })}
      <circle cx="122" cy="122" r="34" fill={CREAM} stroke={INK} strokeWidth="5" />
      <Letter x={122} y={122} size={38}>{letters[0]}</Letter>
    </>
  );
};

const Science = ({ letters, rand }: ArtProps) => {
  const tips = [34, 78, 122, 166];
  const fills = [RED, CREAM, TEAL, GOLD].sort(() => rand() - 0.5);
  return (
    <>
      <path d="M100 184v-52M56 132h88M56 132V88M144 132V88M34 88h44M122 88h44M34 88V60M78 88V60M122 88V60M166 88V60" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      {tips.map((x, i) => <circle key={x} className="cv-pop" style={step(i * 2 + 2)} cx={x} cy="46" r="19" fill={fills[i]} stroke={INK} strokeWidth="4" />)}
      <g className="cv-pop" style={step(0)}>
        <circle cx="100" cy="138" r="30" fill={CREAM} stroke={INK} strokeWidth="5" />
        <Letter x={100} y={138} size={34}>{letters[0]}</Letter>
      </g>
    </>
  );
};

const Food = ({ letters, rand }: ArtProps) => {
  const dish = [RED, TEAL, GOLD][Math.floor(rand() * 3)];
  return (
    <>
      <path d="M24 34v34q0 12 10 14v88M24 34v30M34 34v30M44 34v34q0 12-10 14" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M176 170V34q-18 12-18 52 0 14 18 14" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="100" cy="102" r="54" fill={CREAM} stroke={INK} strokeWidth="5" />
      <g className="cv-pop" style={step(1)}>
        <circle cx="100" cy="102" r="36" fill={dish} />
        <Letter x={100} y={102} size={40} fill={dish === TEAL ? CREAM : INK}>{letters[0]}</Letter>
      </g>
    </>
  );
};

const Pad = ({ letters, rand }: ArtProps) => {
  const fills = [RED, GOLD, TEAL].sort(() => rand() - 0.5);
  return (
    <>
      <path d="M52 54h96q38 0 44 62 4 48-24 48-16 0-34-30H66q-18 30-34 30-28 0-24-48 6-62 44-62z" fill={INK} />
      <path d="M58 78v36M40 96h36" stroke={CREAM} strokeWidth="13" strokeLinecap="round" />
      <circle className="cv-pop" style={step(1)} cx="146" cy="78" r="10" fill={fills[0]} />
      <circle className="cv-pop" style={step(3)} cx="166" cy="98" r="10" fill={fills[1]} />
      <circle className="cv-pop" style={step(5)} cx="132" cy="106" r="10" fill={fills[2]} />
      <circle cx="100" cy="64" r="28" fill={CREAM} stroke={INK} strokeWidth="5" />
      <Letter x={100} y={64} size={32}>{letters[0]}</Letter>
    </>
  );
};

const art: Record<string, (p: ArtProps) => ReactNode> = {
  Word,
  "Connections/Grouping": Grouping,
  Geography,
  "Math/Numbers": Numbers,
  Logic,
  Spatial,
  "Crossword-style": Crossword,
  History,
  "Trivia/Knowledge": Trivia,
  Music,
  "Movies/TV": Movies,
  Sports,
  "Visual/Image": Visual,
  Science,
  Food,
};

/** Called as plain functions, so the seeded generator runs in a fixed order within one render. */
export function CategoryArt({ game }: { game: CoverGame }) {
  const letters = game.name.replace(/^The /, "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return <>{(art[game.category] ?? Pad)({ letters, rand: rng(game.slug) })}</>;
}
