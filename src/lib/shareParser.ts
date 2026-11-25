export interface Result {
  /** Short label such as "3/6". The pasted text itself is never stored. */
  label: string;
  solved: boolean;
}

type Parser = (text: string) => Result | null;

const guesses = (n: number): Result => ({ label: `${n} ${n === 1 ? "guess" : "guesses"}`, solved: true });

/** "4/6", "X/6" and "1,234 4/6*". Skips anything that can't be a score, such as 12/6. */
const outOf: Parser = (text) => {
  for (const m of text.matchAll(/(?<![\d/])([Xx]|\d{1,2})\s?\/\s?(\d{1,2})(?![\d/])/g)) {
    const max = Number(m[2]);
    const failed = m[1]?.toUpperCase() === "X";
    const score = failed ? max : Number(m[1]);
    if (max > 0 && score > 0 && score <= max) return { label: `${failed ? "X" : score}/${max}`, solved: !failed };
  }
  return null;
};

const connections: Parser = (text) => {
  const rows = [...text.matchAll(/(?:🟨|🟩|🟦|🟪){4}/gu)].map((m) => [...m[0]]);
  if (rows.length < 4) return null;
  const solved = rows.filter((r) => r.every((c) => c === r[0])).length === 4;
  const missed = rows.length - 4;
  if (!solved) return { label: "Not solved", solved: false };
  return { label: missed === 0 ? "Perfect" : `${missed} ${missed === 1 ? "mistake" : "mistakes"}`, solved: true };
};

const clock: Parser = (text) => {
  const m = text.match(/(?<![\d:])(\d{1,2}):([0-5]\d)(?![\d:])/);
  return m ? { label: `${Number(m[1])}:${m[2]}`, solved: true } : null;
};

const frames: Parser = (text) => {
  const squares = [...text].filter((c) => "🟥🟩⬛".includes(c));
  const hit = squares.indexOf("🟩");
  if (squares.length === 0) return null;
  return hit >= 0 ? { label: `${hit + 1}/6`, solved: true } : { label: "X/6", solved: false };
};

const counted = (re: RegExp): Parser => (text) => {
  const n = Number(text.match(re)?.[1]);
  return n > 0 ? guesses(n) : null;
};

const parsers: Record<string, Parser> = {
  connections,
  queens: clock,
  tango: clock,
  zip: clock,
  framed: frames,
  globle: counted(/=\s*(\d{1,3})/),
  "globle-capitals": counted(/=\s*(\d{1,3})/),
  contexto: counted(/\b(\d{1,4})\s+guess/i),
  semantle: counted(/\b(\d{1,4})\s+guess/i),
};

export const MAX_SHARE = 2000;

/** Null means the format isn't known; the game is then just marked done. */
export function parseShare(slug: string, text: string): Result | null {
  const clean = text.slice(0, MAX_SHARE);
  return (Object.hasOwn(parsers, slug) ? parsers[slug] : outOf)?.(clean) ?? null;
}
