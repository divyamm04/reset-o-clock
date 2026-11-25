import type { ResetRule } from "./puzzleDay";

export const shiftDay = (date: string, days: number) => {
  const t = new Date(`${date}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + days);
  return t.toISOString().slice(0, 10);
};

export const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

type Previous = (date: string) => string;
export const previousDay: Previous = (d) => shiftDay(d, -1);

/** The puzzle before this one, so weekly games aren't punished for the six days between. */
export function previousPuzzle(rule: ResetRule): Previous {
  if (rule.cadence !== "weekly") return previousDay;
  const days = rule.daysOfWeek ?? [];
  if (days.length === 0) return (d) => shiftDay(d, -7);
  return (d) => {
    let p = previousDay(d);
    for (let i = 0; i < 7 && !days.includes(new Date(`${p}T00:00:00Z`).getUTCDay()); i++) p = previousDay(p);
    return p;
  };
}

/** Today's puzzle not being done yet doesn't break a streak. Missing the one before does. */
export function currentStreak(dates: string[], current: string, previous: Previous): number {
  const set = new Set(dates);
  let d = set.has(current) ? current : previous(current);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = previous(d);
  }
  return n;
}

export function longestStreak(dates: string[], previous: Previous): number {
  const set = new Set(dates);
  const runs = new Map<string, number>();
  let best = 0;
  for (const d of [...set].sort()) {
    const run = (runs.get(previous(d)) ?? 0) + 1;
    runs.set(d, run);
    best = Math.max(best, run);
  }
  return best;
}
