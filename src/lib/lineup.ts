"use client";
import { useSyncExternalStore } from "react";

export interface LineupState {
  lineup: string[];
  /** Slug to the puzzle dates marked done, oldest first. */
  plays: Record<string, string[]>;
}

const KEY = "resetoclock:v1";
const MAX_LINEUP = 60;
const MAX_PLAYS = 400;
const EMPTY: LineupState = { lineup: [], plays: {} };
const listeners = new Set<() => void>();
let cache: LineupState | null = null;

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Stored data may be old, edited by hand or corrupt, so every field is checked. */
export function parseState(raw: string | null): LineupState {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY;
    const { lineup, plays } = data as { lineup?: unknown; plays?: unknown };
    const safePlays: LineupState["plays"] = {};
    if (typeof plays === "object" && plays !== null) {
      for (const [slug, dates] of Object.entries(plays)) {
        safePlays[slug] = strings(dates).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-MAX_PLAYS);
      }
    }
    return { lineup: [...new Set(strings(lineup))].slice(0, MAX_LINEUP), plays: safePlays };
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

export function toggleDone(slug: string, puzzleDate: string) {
  const s = read();
  const dates = s.plays[slug] ?? [];
  const next = dates.includes(puzzleDate) ? dates.filter((d) => d !== puzzleDate) : [...dates, puzzleDate].slice(-MAX_PLAYS);
  write({ ...s, plays: { ...s.plays, [slug]: next } });
}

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
