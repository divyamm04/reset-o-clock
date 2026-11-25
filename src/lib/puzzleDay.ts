/** When a game's puzzle turns over, and which puzzle day it is for a given player. */
export interface ResetRule {
  cadence: "daily" | "weekly" | "unlimited" | "irregular" | "unknown";
  type: "fixed_utc" | "fixed_tz" | "user_local_midnight" | "unknown";
  /** "HH:MM" in the rule's own zone. */
  time: string | null;
  timezone: string | null;
  /** Weekly games only. 0 is Sunday. */
  daysOfWeek?: number[];
}

export interface PuzzleDay {
  /** "YYYY-MM-DD" of the day the current puzzle started, in the rule's zone. */
  puzzleDate: string;
  nextReset: Date | null;
  msRemaining: number | null;
  /** True when we fell back to the player's midnight because the real time is unconfirmed. */
  approximate: boolean;
}

interface Day {
  y: number;
  m: number;
  d: number;
}

const HOUR = 3_600_000;
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(tz: string) {
  let f = formatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23",
      year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
    });
    formatters.set(tz, f);
  }
  return f;
}

/** What the clock on the wall reads in `tz`, encoded as if it were UTC. */
function wallMs(instant: number, tz: string): number {
  const p: Record<string, number> = {};
  for (const part of formatter(tz).formatToParts(instant)) p[part.type] = Number(part.value);
  return Date.UTC(p.year ?? 0, (p.month ?? 1) - 1, p.day ?? 1, p.hour ?? 0, p.minute ?? 0, p.second ?? 0);
}

function dayIn(instant: number, tz: string): Day {
  const w = new Date(wallMs(instant, tz));
  return { y: w.getUTCFullYear(), m: w.getUTCMonth(), d: w.getUTCDate() };
}

const addDays = ({ y, m, d }: Day, n: number): Day => {
  const t = new Date(Date.UTC(y, m, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
};
const weekday = ({ y, m, d }: Day) => new Date(Date.UTC(y, m, d)).getUTCDay();
const iso = ({ y, m, d }: Day) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

/**
 * The instant a wall-clock time happens in `tz`. The offset is sampled on both sides of a possible
 * DST change: a repeated time resolves to its first occurrence, a skipped time moves forward.
 */
function instantOf({ y, m, d }: Day, minutes: number, tz: string): number {
  const wall = Date.UTC(y, m, d, 0, minutes);
  const candidates = [-24 * HOUR, 24 * HOUR].map((shift) => wall - (wallMs(wall + shift, tz) - (wall + shift)));
  const valid = candidates.filter((c) => wallMs(c, tz) === wall);
  return valid.length > 0 ? Math.min(...valid) : Math.max(...candidates);
}

export function getPuzzleDay(rule: ResetRule, now: Date, userTimezone: string): PuzzleDay {
  const t = now.getTime();
  const tz = rule.type === "fixed_utc" ? "UTC" : rule.type === "fixed_tz" && rule.timezone ? rule.timezone : userTimezone;
  const [h = 0, min = 0] = rule.type === "fixed_utc" || rule.type === "fixed_tz" ? (rule.time ?? "00:00").split(":").map(Number) : [];
  const minutes = h * 60 + min;
  const approximate = rule.type === "unknown" || rule.cadence === "unknown";

  let start = dayIn(t, tz);
  if (rule.cadence === "unlimited" || rule.cadence === "irregular") {
    return { puzzleDate: iso(start), nextReset: null, msRemaining: null, approximate: false };
  }
  if (t < instantOf(start, minutes, tz)) start = addDays(start, -1);

  let next = addDays(start, 1);
  if (rule.cadence === "weekly") {
    const days = rule.daysOfWeek?.filter((n) => n >= 0 && n <= 6) ?? [];
    if (days.length === 0) {
      // Release day unknown: group plays by Monday-based week and show no countdown.
      return { puzzleDate: iso(addDays(start, -((weekday(start) + 6) % 7))), nextReset: null, msRemaining: null, approximate: true };
    }
    while (!days.includes(weekday(start))) start = addDays(start, -1);
    next = addDays(start, 1);
    while (!days.includes(weekday(next))) next = addDays(next, 1);
  }

  const nextReset = new Date(instantOf(next, minutes, tz));
  return { puzzleDate: iso(start), nextReset, msRemaining: nextReset.getTime() - t, approximate };
}

export function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86_400);
  const hms = [Math.floor((s % 86_400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return d > 0 ? `${d}d ${hms}` : hms;
}
