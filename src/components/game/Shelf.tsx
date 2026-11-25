"use client";
import type { BrowseGame } from "@/lib/browse";
import { GameCard } from "./GameCard";

/** A client component so the artwork is sent once as HTML, not again in the page payload. */
export function Shelf({ games, label }: { games: BrowseGame[]; label: string }) {
  return (
    <ul className="shelf" tabIndex={0} aria-label={label}>
      {games.map((g) => (
        <li key={g.slug}>
          <GameCard game={g} scope="quick" />
        </li>
      ))}
    </ul>
  );
}
