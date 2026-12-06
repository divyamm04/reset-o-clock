import type { BrowseGame } from "./browse";
import { categoryLabel } from "./categories";

export interface Similar {
  game: BrowseGame;
  reason: string;
}

/** Content similarity from 0 to 1: shared categories, same main category, similar length. Also drives recommend.ts. */
export function similarity(a: BrowseGame, b: BrowseGame): number {
  const shared = a.categories.filter((c) => b.categories.includes(c)).length;
  const union = new Set([...a.categories, ...b.categories]).size;
  const samePrimary = a.categories[0] === b.categories[0] ? 1 : 0;
  const time = 1 - Math.min(1, Math.abs(Math.log(a.minutes / b.minutes)) / Math.log(15));
  return 0.45 * (shared / union) + 0.3 * samePrimary + 0.2 * time + (b.tier === "featured" ? 0.05 : 0);
}

export function similarGames(target: BrowseGame, all: BrowseGame[], limit: number): Similar[] {
  return all
    .filter((g) => g.slug !== target.slug && g.tier !== "archive")
    .map((game) => ({ game, score: similarity(target, game) }))
    .sort((a, b) => b.score - a.score || a.game.name.localeCompare(b.game.name))
    .slice(0, limit)
    .map(({ game }) => {
      const common = target.categories.find((c) => game.categories.includes(c));
      const time = game.minutes === target.minutes ? "same length" : `about ${game.minutes} min`;
      return { game, reason: common ? `Also ${categoryLabel(common).toLowerCase()}, ${time}` : `Something different, ${time}` };
    });
}
