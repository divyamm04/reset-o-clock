"use client";
import { useSyncExternalStore } from "react";
import type { Result } from "./shareParser";
import { localDay } from "./streaks";

export interface LineupState {
  lineup: string[];
  /** Slug to the puzzle dates marked done, oldest first. */
  plays: Record<string, string[]>;
  /** Local calendar day to the games marked done that day, for the heatmap. */
  log: Record<string, string[]>;
  /** Local days on which the whole lineup was finished. */
  complete: string[];
  results: Record<string, Record<string, Result>>;
  liked: string[];
  ratings: Record<string, number>;
}

const KEY = "resetoclock:v1";
const MAX_LINEUP = 60;
const MAX_PLAYS = 400;
const MAX_LOG_DAYS = 800;
export const EMPTY: LineupState = { lineup: [], plays: {}, log: {}, complete: [], results: {}, liked: [], ratings: {} };
const listeners = new Set<() => void>();
let cache: LineupState | null = null;

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const record = (v: unknown): [string, unknown][] => (typeof v === "object" && v !== null && !Array.isArray(v) ? Object.entries(v) : []);
const dates = (v: unknown) => [...new Set(strings(v))].filter((d) => DATE.test(d)).slice(-MAX_PLAYS);

function parseResult(v: unknown): Result | null {
  const r = Object.fromEntries(record(v));
  return typeof r.label === "string" && typeof r.solved === "boolean" ? { label: r.label.slice(0, 24), solved: r.solved } : null;
}

/** Stored data may be old, edited by hand or corrupt, so every field is checked. */
export function parseState(raw: string | null): LineupState {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY;
    const d = Object.fromEntries(record(data));
    const results: LineupState["results"] = {};
    for (const [slug, byDate] of record(d.results)) {
      const kept = record(byDate).flatMap(([date, v]) => {
        const r = parseResult(v);
        return r && DATE.test(date) ? [[date, r] as const] : [];
      });
      if (kept.length > 0) results[slug] = Object.fromEntries(kept.slice(-MAX_PLAYS));
    }
    return {
      lineup: [...new Set(strings(d.lineup))].slice(0, MAX_LINEUP),
      plays: Object.fromEntries(record(d.plays).map(([slug, v]) => [slug, dates(v)])),
      log: Object.fromEntries(record(d.log).filter(([day]) => DATE.test(day)).slice(-MAX_LOG_DAYS).map(([day, v]) => [day, [...new Set(strings(v))]])),
      complete: dates(d.complete),
      results,
      liked: [...new Set(strings(d.liked))],
      ratings: Object.fromEntries(record(d.ratings).filter((e): e is [string, number] => Number.isInteger(e[1]) && Number(e[1]) >= 1 && Number(e[1]) <= 5)),
    };
  } catch {
    return EMPTY;
  }
}

function read(): LineupState {
  if (!cache) {
    try {
      cache = parseState(localStorage.getItem(KEY));
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function write(next: LineupState) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: the lineup still works until the page closes.
  }
  listeners.forEach((l) => l());
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    cache = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

/** Null until the browser's storage has been read. */
export const useLineup = () => useSyncExternalStore<LineupState | null>(subscribe, read, () => null);

export function toggleInLineup(slug: string) {
  const s = read();
  write({ ...s, lineup: s.lineup.includes(slug) ? s.lineup.filter((x) => x !== slug) : [...s.lineup, slug].slice(0, MAX_LINEUP) });
}

export const addToLineup = (slugs: string[]) => {
  const s = read();
  write({ ...s, lineup: [...new Set([...s.lineup, ...slugs])].slice(0, MAX_LINEUP) });
};

export const setLineup = (lineup: string[]) => write({ ...read(), lineup });

export const isDone = (s: LineupState, slug: string, puzzleDate: string) => s.plays[slug]?.includes(puzzleDate) ?? false;

const without = (list: string[], x: string) => list.filter((y) => y !== x);
const withItem = (list: string[], x: string) => (list.includes(x) ? list : [...list, x]);

function markedDone(s: LineupState, slug: string, puzzleDate: string): LineupState {
  const today = localDay(new Date());
  const log = { ...s.log, [today]: withItem(s.log[today] ?? [], slug) };
  const all = s.lineup.length > 0 && s.lineup.every((x) => log[today]?.includes(x));
  return {
    ...s,
    plays: { ...s.plays, [slug]: withItem(s.plays[slug] ?? [], puzzleDate).slice(-MAX_PLAYS) },
    log,
    complete: all ? withItem(s.complete, today) : s.complete,
  };
}

export function toggleDone(slug: string, puzzleDate: string) {
  const s = read();
  if (!isDone(s, slug, puzzleDate)) return write(markedDone(s, slug, puzzleDate));
  const today = localDay(new Date());
  const wasToday = s.log[today]?.includes(slug) ?? false;
  const { [puzzleDate]: _removed, ...otherResults } = s.results[slug] ?? {};
  write({
    ...s,
    plays: { ...s.plays, [slug]: without(s.plays[slug] ?? [], puzzleDate) },
    log: { ...s.log, [today]: without(s.log[today] ?? [], slug) },
    complete: wasToday && s.lineup.includes(slug) ? without(s.complete, today) : s.complete,
    results: { ...s.results, [slug]: otherResults },
  });
}

/** Called when every lineup game is done for its own puzzle day, even if some were finished yesterday. */
export function markLineupComplete() {
  const s = read();
  const today = localDay(new Date());
  if (s.lineup.length > 0 && !s.complete.includes(today)) write({ ...s, complete: [...s.complete, today].slice(-MAX_PLAYS) });
}

export function saveResult(slug: string, puzzleDate: string, result: Result | null) {
  const s = read();
  const next = isDone(s, slug, puzzleDate) ? s : markedDone(s, slug, puzzleDate);
  write(result ? { ...next, results: { ...next.results, [slug]: { ...next.results[slug], [puzzleDate]: result } } } : next);
}

export function clearResult(slug: string, puzzleDate: string) {
  const s = read();
  const { [puzzleDate]: _removed, ...rest } = s.results[slug] ?? {};
  write({ ...s, results: { ...s.results, [slug]: rest } });
}

export function toggleLike(slug: string) {
  const s = read();
  write({ ...s, liked: s.liked.includes(slug) ? without(s.liked, slug) : [...s.liked, slug] });
}

export function rate(slug: string, stars: number) {
  const s = read();
  const { [slug]: _old, ...rest } = s.ratings;
  write({ ...s, ratings: stars ? { ...rest, [slug]: stars } : rest });
}

export const eraseAll = () => write(EMPTY);

let tickNow = 0;
const tickers = new Set<() => void>();
let timer: number | undefined;

function subscribeClock(notify: () => void) {
  tickers.add(notify);
  if (tickers.size === 1) {
    timer = window.setInterval(() => {
      tickNow = Date.now();
      tickers.forEach((t) => t());
    }, 1000);
  }
  return () => {
    tickers.delete(notify);
    if (tickers.size === 0) {
      window.clearInterval(timer);
      tickNow = 0;
    }
  };
}

/** One shared clock for every countdown on the page. Null on the server. */
export function useNow(): Date | null {
  const ms = useSyncExternalStore(subscribeClock, () => (tickNow ||= Date.now()), () => 0);
  return ms ? new Date(ms) : null;
}

export const userTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
