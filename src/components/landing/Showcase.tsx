"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CoverArt, type CoverGame } from "@/components/covers/CoverArt";
import GlareHover from "@/components/ui/GlareHover";
import { categoryLabel } from "@/lib/categories";

export interface ShowcaseGame extends CoverGame {
  description: string;
  minutes: number;
}

const PLAY_MS = 2600;

export function Showcase({ games }: { games: ShowcaseGame[] }) {
  const root = useRef<HTMLUListElement>(null);

  // Each cover plays once as it scrolls in. Hover and focus replay it through CSS.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          io.unobserve(target);
          target.classList.remove("is-armed");
          target.classList.add("is-playing");
          timers.push(window.setTimeout(() => target.classList.remove("is-playing"), PLAY_MS));
        }),
      { threshold: 0.3 },
    );
    for (const card of el.children) {
      if (card.getBoundingClientRect().top > window.innerHeight) card.classList.add("is-armed");
      io.observe(card);
    }
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <ul ref={root} className="showcase">
      {games.map((game) => (
        <li key={game.slug} className="cover-host">
          <Link href={`/games/${game.slug}`} prefetch={false}>
            <GlareHover className="cover-frame" borderRadius="20px" width="100%" glareOpacity={0.35} rimGlint={false}>
              <CoverArt game={game} scope="show" />
            </GlareHover>
            <span className="cover-name">{game.name}</span>
            <span className="cover-desc">{game.description}</span>
            <span className="cover-meta">
              {categoryLabel(game.category)}, about {game.minutes} min
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
