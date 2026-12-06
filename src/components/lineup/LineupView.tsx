"use client";
import { MotionConfig, Reorder, useDragControls } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoverArt } from "@/components/covers/CoverArt";
import { Countdown, DoneButton } from "@/components/game/GameActions";
import { Shelf } from "@/components/game/Shelf";
import { recommend } from "@/lib/recommend";
import { useAccount } from "@/lib/sync";
import type { BrowseGame } from "@/lib/browse";
import { gsap, useGSAP } from "@/lib/gsap";
import { addToLineup, isDone, markLineupComplete, setLineup, toggleInLineup, useLineup, useNow, userTimezone } from "@/lib/lineup";
import { getPuzzleDay } from "@/lib/puzzleDay";
import { prefersReducedMotion } from "@/lib/useReducedMotion";

const COLORS = ["#ffc83d", "#2bb698", "#ff86a8", "#7fa8ff", "#ff6a3d", "#b5d94c"];
const PIECES = 70;

export function LineupView({ games, starters }: { games: BrowseGame[]; starters: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const state = useLineup();
  const now = useNow();
  const [message, setMessage] = useState("");
  const { contextSafe } = useGSAP({ scope: root });

  const party = contextSafe(() => {
    if (prefersReducedMotion()) return;
    const bits = gsap.utils.toArray<HTMLElement>(".bit");
    gsap.killTweensOf(bits);
    gsap
      .timeline()
      .set(bits, { x: 0, y: 0, rotation: 0, opacity: 1, scale: () => gsap.utils.random(0.6, 1.3) })
      .to(bits, {
        x: () => gsap.utils.random(-window.innerWidth / 2, window.innerWidth / 2),
        y: () => gsap.utils.random(-window.innerHeight * 0.65, -80),
        rotation: () => gsap.utils.random(-360, 360),
        duration: () => gsap.utils.random(0.5, 0.9),
        ease: "power3.out",
      })
      .to(bits, { y: "+=900", rotation: "+=300", opacity: 0, duration: () => gsap.utils.random(1.2, 2), ease: "power1.in" }, 0.6);
    gsap.fromTo(".score-num", { scale: 0.5 }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.4)" });
  });

  const account = useAccount();
  const day = now ? now.toDateString() : "";
  // Recomputed when the data or the day changes, not on every clock tick.
  const picks = useMemo(
    () => (state && day ? recommend(games, state, new Date(day)) : []),
    [games, state, day],
  );

  const finished =
    state !== null &&
    now !== null &&
    games.some((g) => state.lineup.includes(g.slug)) &&
    games.every((g) => !state.lineup.includes(g.slug) || isDone(state, g.slug, getPuzzleDay(g.reset, now, userTimezone()).puzzleDate));
  useEffect(() => {
    if (finished) markLineupComplete();
  }, [finished]);

  if (!state || !now) return <p className="lineup-loading" role="status">Loading your lineup…</p>;

  const list = state.lineup.flatMap((slug) => games.find((g) => g.slug === slug) ?? []);
  const doneOf = (g: BrowseGame) => isDone(state, g.slug, getPuzzleDay(g.reset, now, userTimezone()).puzzleDate);
  const left = list.filter((g) => !doneOf(g));
  const next = left[0];
  const doneCount = list.length - left.length;

  if (list.length === 0) {
    const picks = starters.flatMap((slug) => games.find((g) => g.slug === slug) ?? []);
    return (
      <div className="empty">
        <h2>No games here yet.</h2>
        <p>Add games from any card with the plus button, or start with six favourites and change them later.</p>
        <div className="starter-row" aria-hidden="true">
          {picks.map((g) => (
            <span key={g.slug} className="starter">
              <CoverArt game={{ slug: g.slug, name: g.name, category: g.categories[0] ?? "Other" }} scope="starter" />
            </span>
          ))}
        </div>
        <div className="game-actions">
          <button type="button" className="btn" onClick={() => addToLineup(starters)}>
            Use these six
          </button>
          <Link href="/browse" className="btn btn-quiet">
            Browse the games
          </Link>
        </div>
      </div>
    );
  }

  const move = (slug: string, by: number) => {
    const order = list.map((g) => g.slug);
    const from = order.indexOf(slug);
    const to = from + by;
    if (to < 0 || to >= order.length) return;
    order.splice(from, 1);
    order.splice(to, 0, slug);
    setLineup(order);
    setMessage(`Moved to position ${to + 1} of ${order.length}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="lineup">
        <aside className="lineup-score">
          <p className="score" role="status">
            <span className="score-num tabular">
              {doneCount}
              <span className="score-of">/{list.length}</span>
            </span>
            <span>{left.length === 0 ? "All done for today" : "done today"}</span>
          </p>
          <div className="bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${doneCount / list.length})` }} />
          </div>
          {next ? (
            <a className="btn" href={next.url} target="_blank" rel="noopener noreferrer">
              Play next: {next.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <p className="lineup-clear">See you after the reset.</p>
          )}
          <p className="lineup-note">
            {account.phase === "signedIn" ? "Saved to your account." : "Saved in this browser only."}{" "}
            <Link href="/stats" className="inline-link">
              See my stats
            </Link>
          </p>
        </aside>

        <Reorder.Group axis="y" values={list.map((g) => g.slug)} onReorder={setLineup} className="lineup-list">
          {list.map((g, i) => (
            <Row
              key={g.slug}
              game={g}
              done={doneOf(g)}
              first={i === 0}
              last={i === list.length - 1}
              onMove={(by) => move(g.slug, by)}
              onDone={() => {
                if (left.length === 1 && left[0]?.slug === g.slug) party();
              }}
            />
          ))}
        </Reorder.Group>
        <p className="sr-only" role="status">{message}</p>
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: PIECES }, (_, i) => (
            <i key={i} className="bit" style={{ background: COLORS[i % COLORS.length] }} />
          ))}
        </div>
      </div>
      {picks.length > 0 && (
        <section className="picks" aria-labelledby="picks-title">
          <h2 id="picks-title">Picked for you</h2>
          <p className="picks-sub">From what you like, rate and play. Worked out in your browser.</p>
          <Shelf games={picks.map((p) => ({ game: p.game, reason: `Because you like ${p.because}` }))} label="Games picked for you, scrolls sideways" />
        </section>
      )}
    </MotionConfig>
  );
}

interface RowProps {
  game: BrowseGame;
  done: boolean;
  first: boolean;
  last: boolean;
  onMove: (by: number) => void;
  onDone: () => void;
}

function Row({ game, done, first, last, onMove, onDone }: RowProps) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={game.slug} dragListener={false} dragControls={controls} className="row" data-done={done} whileDrag={{ scale: 1.02, zIndex: 5 }}>
      <span className="grip" aria-hidden="true" onPointerDown={(e) => controls.start(e)}>
        <svg viewBox="0 0 12 20">
          <path d="M3 4h.01M9 4h.01M3 10h.01M9 10h.01M3 16h.01M9 16h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
      <Link href={`/games/${game.slug}`} prefetch={false} className="row-main">
        <span className="row-cover">
          <CoverArt game={{ slug: game.slug, name: game.name, category: game.categories[0] ?? "Other" }} scope="row" />
        </span>
        <span>
          <span className="row-name">{game.name}</span>
          <span className="row-time">
            Resets in <Countdown rule={game.reset} />
          </span>
        </span>
      </Link>
      <div className="row-actions">
        <DoneButton slug={game.slug} name={game.name} rule={game.reset} onDone={onDone} />
        <span className="row-tools">
          <a className="tool" href={game.url} target="_blank" rel="noopener noreferrer" aria-label={`Play ${game.name} in a new tab`}>
            Play
          </a>
          <button type="button" className="tool" aria-label={`Move ${game.name} up`} disabled={first} onClick={() => onMove(-1)}>
            Up
          </button>
          <button type="button" className="tool" aria-label={`Move ${game.name} down`} disabled={last} onClick={() => onMove(1)}>
            Down
          </button>
          <button type="button" className="tool" aria-label={`Remove ${game.name} from your lineup`} onClick={() => toggleInLineup(game.slug)}>
            Remove
          </button>
        </span>
      </div>
    </Reorder.Item>
  );
}
