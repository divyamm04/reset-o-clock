import { z } from "zod";
import seed from "../../data/games.seed.json";

const gameSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  url: z.url(),
  shortDescription: z.string().min(1),
  categories: z.array(z.string()).min(1),
  avgMinutes: z.number().positive(),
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
