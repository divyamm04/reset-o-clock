"use client";
import { useId, useState } from "react";
import { clearResult, rate, saveResult, toggleLike, useLineup, useNow, userTimezone } from "@/lib/lineup";
import { getPuzzleDay, type ResetRule } from "@/lib/puzzleDay";
import { MAX_SHARE, parseShare } from "@/lib/shareParser";
import { currentStreak, previousPuzzle } from "@/lib/streaks";

interface Props {
  slug: string;
  name: string;
  rule: ResetRule;
}

export function GameLog({ slug, name, rule }: Props) {
  const id = useId();
  const state = useLineup();
  const now = useNow();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const date = now ? getPuzzleDay(rule, now, userTimezone()).puzzleDate : null;
  const saved = date ? state?.results[slug]?.[date] : undefined;
  const streak = state && date ? currentStreak(state.plays[slug] ?? [], date, previousPuzzle(rule)) : 0;
  const liked = state?.liked.includes(slug) ?? false;
  const rating = state?.ratings[slug] ?? 0;

  return (
    <section className="game-log" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>Your {name}</h2>
      <div className="log-grid">
        <div>
          <p className="log-label">Streak</p>
          <p className="log-big tabular">{streak}</p>
        </div>
        <div className="log-opinion">
          <button type="button" className="chip" aria-pressed={liked} onClick={() => toggleLike(slug)}>
            {liked ? "Liked" : "Like"}
          </button>
          <fieldset>
            <legend>Your rating</legend>
            <div className="chips">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className="chip chip-num" aria-pressed={rating === n} aria-label={`${n} out of 5`} onClick={() => rate(slug, rating === n ? 0 : n)}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <form
          className="log-paste"
          onSubmit={(e) => {
            e.preventDefault();
            if (!date || !text.trim()) {
              setNote("Paste your result first.");
              return;
            }
            const result = parseShare(slug, text);
            saveResult(slug, date, result);
            setNote(result ? `Saved ${result.label}.` : saved ? "We couldn't read a score in that. Your earlier one is unchanged." : "We couldn't read a score in that, so it's just marked done.");
            setText("");
          }}
        >
          <label htmlFor={`${id}-t`}>Paste today&apos;s result</label>
          <textarea id={`${id}-t`} rows={3} maxLength={MAX_SHARE} value={text} onChange={(e) => setText(e.target.value)} placeholder={`The text ${name} gives you when you share`} />
          <div className="log-row">
            <button type="submit" className="btn">
              Save result
            </button>
            {saved && date && (
              <span>
                Today: <strong>{saved.label}</strong>{" "}
                <button type="button" className="link-btn" onClick={() => clearResult(slug, date)}>
                  Clear
                </button>
              </span>
            )}
          </div>
          <p role="status" className="log-note">
            {note}
          </p>
        </form>
      </div>
      <p className="log-note">Only the score is kept, and only in this browser.</p>
    </section>
  );
}
