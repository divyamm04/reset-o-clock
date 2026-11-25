import { z } from "zod";
import type { BrowseGame } from "./browse";
import seed from "../../data/games.seed.json";

const gameSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  url: z.url(),
  shortDescription: z.string().min(1),
  categories: z.array(z.string()).min(1),
  avgMinutes: z.number().positive(),
  cadence: z.enum(["daily", "weekly", "unlimited", "irregular", "unknown"]),
  status: z.enum(["active", "broken", "dead", "pending_review"]),
  tier: z.enum(["featured", "standard", "archive"]),
});

export type Game = z.infer<typeof gameSchema>;

export const games: Game[] = z.array(gameSchema).parse(seed);

/** Games cleared for display. Pending games stay hidden until someone has checked them. */
export const visibleGames = games.filter((g) => g.status === "active");

export function getGame(slug: string): Game {
  const game = visibleGames.find((g) => g.slug === slug);
  if (!game) throw new Error(`Game "${slug}" is missing or not active`);
  return game;
}

const listed: BrowseGame[] = visibleGames.map((g) => ({
  slug: g.slug,
  name: g.name,
  url: g.url,
  description: g.shortDescription,
  categories: g.categories,
  minutes: g.avgMinutes,
  daily: g.cadence === "daily",
  tier: g.tier,
}));

/** Deals one game per category in turn, so a tier doesn't open with a run of word games. */
function mixCategories(list: BrowseGame[]): BrowseGame[] {
  const dealt = new Map<string, number>();
  return list
    .map((game) => {
      const key = `${game.tier}:${game.categories[0]}`;
      const turn = dealt.get(key) ?? 0;
      dealt.set(key, turn + 1);
      return { game, turn };
    })
    .sort((a, b) => a.turn - b.turn)
    .map(({ game }) => game);
}

export const browseGames = mixCategories(listed);

/** Categories with at least one listed game, largest first. */
export const categoryCounts = [...new Set(browseGames.flatMap((g) => g.categories))]
  .map((name) => ({ name, count: browseGames.filter((g) => g.tier !== "archive" && g.categories.includes(name)).length }))
  .filter((c) => c.count > 0)
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
