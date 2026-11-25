import { CoverArt } from "@/components/covers/CoverArt";
import type { BrowseGame } from "@/lib/browse";
import { categoryLabel } from "@/lib/categories";

export function GameCard({ game, scope }: { game: BrowseGame; scope: string }) {
  const category = game.categories[0] ?? "Other";
  return (
    <a className="game-card cover-host" href={game.url} target="_blank" rel="noopener noreferrer">
      <span className="game-cover cover-frame">
        <CoverArt game={{ slug: game.slug, name: game.name, category }} scope={scope} />
      </span>
      <span className="game-name">{game.name}</span>
      <span className="game-desc">{game.description}</span>
      <span className="cover-meta">
        {categoryLabel(category)}, about {game.minutes} min
        <span className="sr-only">. Opens the official site in a new tab.</span>
      </span>
    </a>
  );
}
