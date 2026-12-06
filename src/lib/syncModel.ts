// Shared by the browser and the server: turns edits into small change records,
// and turns the server's copy back into the shape the UI uses.
import type { LineupState } from "./lineup";
import type { Result } from "./shareParser";

export const NAME_MAX = 30;
/** The name shown on the site: no control characters, single spaces, at most NAME_MAX characters. */
export const cleanName = (raw: string) =>
  raw
    .replace(/\p{C}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX);

export type Change =
  | { k: "lineup"; slugs: string[]; at: number }
  | { k: "play"; slug: string; date: string; day: string; done: boolean; result: Result | null; at: number }
  | { k: "like"; slug: string; v: boolean; at: number }
  | { k: "rate"; slug: string; v: number; at: number }
  | { k: "complete"; day: string; v: boolean; at: number };

/** What the server sends back: only things that currently exist, removals already applied. */
export interface Snapshot {
  lineup: string[];
  plays: { slug: string; date: string; day: string; result: Result | null }[];
  liked: string[];
  ratings: Record<string, number>;
  complete: string[];
}

export const EMPTY_STATE: LineupState = { lineup: [], plays: {}, log: {}, complete: [], results: {}, liked: [], ratings: {} };

/** Two changes with the same key describe the same thing, so only the latest needs sending. */
export function changeKey(c: Change): string {
  switch (c.k) {
    case "lineup":
      return "lineup";
    case "play":
      return `play:${c.slug}:${c.date}`;
    case "like":
    case "rate":
      return `${c.k}:${c.slug}`;
    case "complete":
      return `complete:${c.day}`;
  }
}

/** Keeps the latest change per key, in the order the keys last changed. */
export function coalesce(changes: Change[]): Change[] {
  const latest = new Map<string, Change>();
  for (const c of changes) {
    const key = changeKey(c);
    const old = latest.get(key);
    if (old && old.at > c.at) continue;
    latest.delete(key);
    latest.set(key, c);
  }
  return [...latest.values()];
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const sameResult = (a: Result | undefined, b: Result | undefined) => a?.label === b?.label && a?.solved === b?.solved;

/** The calendar day a puzzle was marked done, read from the heatmap log. */
function dayOf(s: LineupState, slug: string, date: string, today: string): string {
  if (s.log[today]?.includes(slug) && date === s.plays[slug]?.at(-1)) return today;
  const days = Object.keys(s.log)
    .filter((d) => d >= date && s.log[d]?.includes(slug))
    .sort();
  return days[0] ?? date;
}

/** Everything that differs between two states, stamped with one time. */
export function diff(prev: LineupState, next: LineupState, at: number, today: string): Change[] {
  const out: Change[] = [];
  if (!sameList(prev.lineup, next.lineup)) out.push({ k: "lineup", slugs: next.lineup, at });

  for (const slug of new Set([...Object.keys(prev.plays), ...Object.keys(next.plays)])) {
    const before = new Set(prev.plays[slug] ?? []);
    const after = new Set(next.plays[slug] ?? []);
    for (const date of after) {
      const result = next.results[slug]?.[date];
      if (before.has(date) && sameResult(prev.results[slug]?.[date], result)) continue;
      out.push({ k: "play", slug, date, day: dayOf(next, slug, date, today), done: true, result: result ?? null, at });
    }
    for (const date of before) {
      if (!after.has(date)) out.push({ k: "play", slug, date, day: date, done: false, result: null, at });
    }
  }

  const liked = new Set(next.liked);
  for (const slug of new Set([...prev.liked, ...next.liked])) {
    if (prev.liked.includes(slug) !== liked.has(slug)) out.push({ k: "like", slug, v: liked.has(slug), at });
  }
  for (const slug of new Set([...Object.keys(prev.ratings), ...Object.keys(next.ratings)])) {
    const v = next.ratings[slug] ?? 0;
    if ((prev.ratings[slug] ?? 0) !== v) out.push({ k: "rate", slug, v, at });
  }
  const complete = new Set(next.complete);
  for (const day of new Set([...prev.complete, ...next.complete])) {
    if (prev.complete.includes(day) !== complete.has(day)) out.push({ k: "complete", day, v: complete.has(day), at });
  }
  return out;
}

const add = (list: string[], x: string) => (list.includes(x) ? list : [...list, x]);
const remove = (list: string[], x: string) => list.filter((y) => y !== x);

/** Replays one change on top of a state, for edits made while a sync was in flight. */
export function applyChange(s: LineupState, c: Change): LineupState {
  switch (c.k) {
    case "lineup":
      return { ...s, lineup: c.slugs };
    case "like":
      return { ...s, liked: c.v ? add(s.liked, c.slug) : remove(s.liked, c.slug) };
    case "rate": {
      const { [c.slug]: _old, ...rest } = s.ratings;
      return { ...s, ratings: c.v ? { ...rest, [c.slug]: c.v } : rest };
    }
    case "complete":
      return { ...s, complete: c.v ? add(s.complete, c.day).sort() : remove(s.complete, c.day) };
    case "play": {
      const { [c.date]: _old, ...otherResults } = s.results[c.slug] ?? {};
      if (!c.done) {
        const log = Object.fromEntries(Object.entries(s.log).map(([d, slugs]) => [d, d === c.day ? remove(slugs, c.slug) : slugs]));
        return { ...s, plays: { ...s.plays, [c.slug]: remove(s.plays[c.slug] ?? [], c.date) }, results: { ...s.results, [c.slug]: otherResults }, log };
      }
      return {
        ...s,
        plays: { ...s.plays, [c.slug]: add(s.plays[c.slug] ?? [], c.date).sort() },
        results: { ...s.results, [c.slug]: c.result ? { ...otherResults, [c.date]: c.result } : otherResults },
        log: { ...s.log, [c.day]: add(s.log[c.day] ?? [], c.slug) },
      };
    }
  }
}

export function fromSnapshot(snap: Snapshot): LineupState {
  const s: LineupState = { ...EMPTY_STATE, lineup: snap.lineup, liked: snap.liked, ratings: snap.ratings, complete: [...snap.complete].sort(), plays: {}, log: {}, results: {} };
  for (const p of [...snap.plays].sort((a, b) => a.date.localeCompare(b.date))) {
    s.plays[p.slug] = [...(s.plays[p.slug] ?? []), p.date];
    s.log[p.day] = add(s.log[p.day] ?? [], p.slug);
    if (p.result) s.results[p.slug] = { ...s.results[p.slug], [p.date]: p.result };
  }
  return s;
}

/** What a device already has when it first signs in, stamped as old so the account's own data wins any clash. */
export const importChanges = (s: LineupState, today: string) => diff(EMPTY_STATE, s, 1, today);
