// Picks games for one person from what they already do here. Runs in the browser, so it works for guests
// and nothing about their taste is sent anywhere.
//
// Item-to-item, content-based: each thing the person did gives a game a weight (like, rating, plays,
// lineup). A candidate's score is the weighted average of its similarity to those games. The top list
// is then re-ranked for variety, so one taste doesn't fill every slot.
import type { BrowseGame } from "./browse";
import type { LineupState } from "./lineup";
import { similarity } from "./similar";

export interface Pick {
  game: BrowseGame;
  /** The game that contributed most, for "Because you like …". */
  because: string;
  score: number;
}

const DAY = 86_400_000;

/** How much each game tells us about taste. Positive pulls similar games up, negative pushes them down. */
export function signals(s: LineupState, today: Date): Map<string, number> {
  const w = new Map<string, number>();
  const add = (slug: string, v: number) => w.set(slug, (w.get(slug) ?? 0) + v);
  const since = today.getTime() - 30 * DAY;
  for (const slug of s.lineup) add(slug, 2);
  for (const slug of s.liked) add(slug, 3);
  // 5 stars +3, 4 stars +1.5, 3 stars 0, 1 star -3.
  for (const [slug, r] of Object.entries(s.ratings)) if (r > 0) add(slug, (r - 3) * 1.5);
  for (const [slug, dates] of Object.entries(s.plays)) {
    const recent = dates.filter((d) => Date.parse(d) >= since).length;
    if (recent > 0) add(slug, Math.min(3, 0.4 * recent));
  }
  for (const [slug, v] of w) if (v === 0) w.delete(slug);
  return w;
}

/** Enough to go on: at least one positive signal. */
export const hasTaste = (w: Map<string, number>) => [...w.values()].some((v) => v > 0);

export function recommend(all: BrowseGame[], s: LineupState, today: Date, limit = 8): Pick[] {
  const w = signals(s, today);
  if (!hasTaste(w)) return [];
  const bySlug = new Map(all.map((g) => [g.slug, g]));
  const seeds = [...w].flatMap(([slug, weight]) => {
    const game = bySlug.get(slug);
    return game ? [{ game, weight }] : [];
  });
  const total = seeds.reduce((sum, x) => sum + Math.abs(x.weight), 0);
  const known = new Set([...s.lineup, ...s.liked, ...Object.keys(s.ratings), ...Object.keys(s.plays)]);

  const scored = all
    .filter((g) => !known.has(g.slug) && g.tier !== "archive")
    .map((game) => {
      let score = 0;
      let best = { slug: "", v: -Infinity };
      for (const seed of seeds) {
        const v = seed.weight * similarity(seed.game, game);
        score += v;
        if (v > best.v) best = { slug: seed.game.name, v };
      }
      return { game, because: best.slug, score: score / total };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score || a.game.name.localeCompare(b.game.name));

  return diversify(scored, limit);
}

/**
 * Maximal marginal relevance: each next pick balances its own score (scaled so the best is 1) against
 * how close it is to the picks already made. On top, no main category fills more than half the slots,
 * so someone who loves Wordle gets mostly word games, not only word games.
 */
export function diversify(ranked: Pick[], limit: number, lambda = 0.7): Pick[] {
  // The whole list, not a top slice: with 40+ word games, any top slice can be all word games.
  // At this catalogue size that is a few thousand comparisons.
  const pool = ranked.slice();
  const top = Math.max(...pool.map((p) => p.score), Number.EPSILON);
  const cap = Math.ceil(limit / 2);
  const kind = (p: Pick) => p.game.categories[0] ?? "Other";
  const out: Pick[] = [];
  while (out.length < limit && pool.length > 0) {
    let bestI = -1;
    let bestV = -Infinity;
    pool.forEach((p, i) => {
      if (out.filter((q) => kind(q) === kind(p)).length >= cap) return;
      const closest = out.reduce((m, q) => Math.max(m, similarity(q.game, p.game)), 0);
      const v = lambda * (p.score / top) - (1 - lambda) * closest;
      if (v > bestV) {
        bestV = v;
        bestI = i;
      }
    });
    if (bestI === -1) break;
    out.push(...pool.splice(bestI, 1));
  }
  return out;
}
