import Fuse from "fuse.js";
import type { ResetRule } from "./puzzleDay";

export interface BrowseGame {
  slug: string;
  name: string;
  url: string;
  description: string;
  categories: string[];
  minutes: number;
  daily: boolean;
  reset: ResetRule;
  tier: "featured" | "standard" | "archive";
}

export const SORTS = { featured: "Featured", az: "A to Z", shortest: "Shortest first" } as const;
export const TIMES = [3, 5, 10] as const;

export interface Filters {
  q: string;
  categories: string[];
  max: number | null;
  daily: boolean;
  sort: keyof typeof SORTS;
}

const isSort = (s: string | null): s is keyof typeof SORTS => s !== null && Object.hasOwn(SORTS, s);

/** Query strings are user input: anything unrecognised becomes a default. Hand-checked to keep Zod out of the browser bundle. */
export function parseFilters(params: URLSearchParams, known: string[]): Filters {
  const sort = params.get("sort");
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    categories: [...new Set(params.getAll("category"))].filter((c) => known.includes(c)),
    max: TIMES.find((t) => String(t) === params.get("max")) ?? null,
    daily: params.get("daily") === "1",
    sort: isSort(sort) ? sort : "featured",
  };
}

export function toQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  f.categories.forEach((c) => p.append("category", c));
  if (f.max) p.set("max", String(f.max));
  if (f.daily) p.set("daily", "1");
  if (f.sort !== "featured") p.set("sort", f.sort);
  return p.toString();
}

export const createIndex = (games: BrowseGame[]) =>
  new Fuse(games, {
    keys: [
      { name: "name", weight: 3 },
      { name: "categories", weight: 1.5 },
      { name: "description", weight: 1 },
    ],
    threshold: 0.32,
    ignoreLocation: true,
  });

const rank = { featured: 0, standard: 1, archive: 2 };

export function applyFilters(games: BrowseGame[], index: Fuse<BrowseGame>, f: Filters): BrowseGame[] {
  const q = f.q.trim();
  // Archive games only surface when someone searches for them.
  const pool = q ? index.search(q).map((r) => r.item) : games.filter((g) => g.tier !== "archive");
  const hits = pool.filter(
    (g) =>
      (f.categories.length === 0 || g.categories.some((c) => f.categories.includes(c))) &&
      (f.max === null || g.minutes <= f.max) &&
      (!f.daily || g.daily),
  );
  const byName = (a: BrowseGame, b: BrowseGame) => a.name.localeCompare(b.name);
  if (f.sort === "az") return hits.sort(byName);
  if (f.sort === "shortest") return hits.sort((a, b) => a.minutes - b.minutes || byName(a, b));
  // Sorting is stable, so each tier keeps the mixed order built in games.ts. With a query, Fuse's relevance order beats tier order.
  return q ? hits : hits.sort((a, b) => rank[a.tier] - rank[b.tier]);
}
