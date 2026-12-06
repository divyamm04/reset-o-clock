"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CoverArt } from "@/components/covers/CoverArt";
import CountUp from "@/components/ui/CountUp";
import type { BrowseGame } from "@/lib/browse";
import { eraseAll, useLineup, useNow, userTimezone } from "@/lib/lineup";
import { useAccount } from "@/lib/sync";
import { getPuzzleDay } from "@/lib/puzzleDay";
import { currentStreak, localDay, longestStreak, previousDay, previousPuzzle } from "@/lib/streaks";
import { Heatmap } from "./Heatmap";

export function StatsView({ games }: { games: BrowseGame[] }) {
  const state = useLineup();
  const now = useNow();
  const dialog = useRef<HTMLDialogElement>(null);
  const [erased, setErased] = useState(false);
  const synced = useAccount().phase === "signedIn";
  if (!state || !now) return <p className="lineup-loading" role="status">Loading your stats…</p>;

  const today = localDay(now);
  const lead = currentStreak(state.complete, today, previousDay);
  const total = Object.values(state.plays).reduce((n, d) => n + d.length, 0);
  const rows = games
    .flatMap((game) => {
      const dates = state.plays[game.slug] ?? [];
      if (dates.length === 0) return [];
      const previous = previousPuzzle(game.reset);
      const { puzzleDate } = getPuzzleDay(game.reset, now, userTimezone());
      return [{ game, played: dates.length, streak: currentStreak(dates, puzzleDate, previous), best: longestStreak(dates, previous) }];
    })
    .sort((a, b) => b.streak - a.streak || b.played - a.played);

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "resetoclock-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stats">
      {total === 0 ? (
        <div className="empty">
          <h2>{erased ? "Everything is cleared." : "Nothing to count yet."}</h2>
          <p>Mark a game done and your streaks start here.</p>
          <Link href="/lineup" className="btn">
            Open my lineup
          </Link>
        </div>
      ) : (
        <>
          <dl className="stat-row">
            <div className="stat-lead">
              <dt>Full lineup streak</dt>
              <dd>
                <CountUp to={lead} duration={1} /> <small>{lead === 1 ? "day" : "days"}</small>
              </dd>
            </div>
            <div>
              <dt>Best full lineup streak</dt>
              <dd>
                <CountUp to={longestStreak(state.complete, previousDay)} duration={1} />
              </dd>
            </div>
            <div>
              <dt>Puzzles done</dt>
              <dd>
                <CountUp to={total} duration={1} />
              </dd>
            </div>
          </dl>
          <section aria-labelledby="heat-title">
            <h2 id="heat-title">Games finished each day</h2>
            <Heatmap log={state.log} today={today} />
          </section>
          <section aria-labelledby="streak-title">
            <h2 id="streak-title">Streak by game</h2>
            <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="streak-title">
              <table className="streaks">
                <thead>
                  <tr>
                    <th scope="col">Game</th>
                    <th scope="col">Now</th>
                    <th scope="col">Best</th>
                    <th scope="col">Played</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ game, streak, best, played }) => (
                    <tr key={game.slug}>
                      <th scope="row">
                        <Link href={`/games/${game.slug}`} prefetch={false} className="streak-game">
                          <span className="streak-cover">
                            <CoverArt game={{ slug: game.slug, name: game.name, category: game.categories[0] ?? "Other" }} scope="stat" />
                          </span>
                          {game.name}
                        </Link>
                      </th>
                      <td className="tabular">{streak}</td>
                      <td className="tabular">{best}</td>
                      <td className="tabular">{played}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
      <section aria-labelledby="data-title" className="data-tools">
        <h2 id="data-title">Your data</h2>
        <p>{synced ? "Everything here is saved in this browser and in your account." : "Everything here is stored in this browser. Clearing your browser data removes it."}</p>
        <div className="game-actions">
          <button type="button" className="btn btn-quiet" onClick={download}>
            Download a copy
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.showModal()}>
            Delete everything
          </button>
        </div>
      </section>
      <dialog ref={dialog} className="confirm" aria-labelledby="confirm-title" data-lenis-prevent>
        <h2 id="confirm-title">Delete your lineup, streaks and results?</h2>
        <p>
          {synced ? "It is removed from your account on every device too. " : ""}This can&apos;t be undone. Download a copy first if you want to keep it.
        </p>
        <div className="game-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              eraseAll();
              setErased(true);
              dialog.current?.close();
            }}
          >
            Delete everything
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
            Keep my data
          </button>
        </div>
      </dialog>
    </div>
  );
}
