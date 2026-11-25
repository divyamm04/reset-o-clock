"use client";
import Link from "next/link";
import { CoverArt } from "@/components/covers/CoverArt";
import type { BrowseGame } from "@/lib/browse";
import { categoryLabel } from "@/lib/categories";
import { LineupButton } from "./LineupButton";
import { CoverTransition } from "./CoverTransition";

export function GameCard({ game, scope, note }: { game: BrowseGame; scope: string; note?: string }) {
  const category = game.categories[0] ?? "Other";
  return (
    <div className="game-card cover-host">
      <Link href={`/games/${game.slug}`} prefetch={false} className="game-link">
        <CoverTransition slug={game.slug}>
          <span className="game-cover cover-frame">
            <CoverArt game={{ slug: game.slug, name: game.name, category }} scope={scope} />
          </span>
        </CoverTransition>
        <span className="game-name">{game.name}</span>
        <span className="game-desc">{game.description}</span>
        <span className="cover-meta">{note ?? `${categoryLabel(category)}, about ${game.minutes} min`}</span>
      </Link>
      <LineupButton slug={game.slug} name={game.name} compact />
    </div>
  );
}
