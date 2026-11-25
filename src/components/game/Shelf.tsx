"use client";
import type { BrowseGame } from "@/lib/browse";
import type { Similar } from "@/lib/similar";
import { GameCard } from "./GameCard";

/** A client component so the artwork is sent once as HTML, not again in the page payload. */
export function Shelf({ games, label }: { games: (BrowseGame | Similar)[]; label: string }) {
  return (
    <ul className="shelf" tabIndex={0} aria-label={label}>
      {games.map((item) => {
        const { game, reason } = "game" in item ? item : { game: item, reason: undefined };
        return (
          <li key={game.slug}>
            <GameCard game={game} scope="quick" note={reason} />
          </li>
        );
      })}
    </ul>
  );
}
