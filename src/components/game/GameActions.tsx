"use client";
import { gsap, useGSAP } from "@/lib/gsap";
import { isDone, toggleDone, useLineup, useNow, userTimezone } from "@/lib/lineup";
import { formatRemaining, getPuzzleDay, type ResetRule } from "@/lib/puzzleDay";
import { prefersReducedMotion } from "@/lib/useReducedMotion";

export function Countdown({ rule }: { rule: ResetRule }) {
  const now = useNow();
  if (!now) return <span className="countdown tabular">--:--:--</span>;
  const { msRemaining, approximate } = getPuzzleDay(rule, now, userTimezone());
  if (msRemaining === null) return <span className="countdown">{rule.cadence === "weekly" ? "Weekly, release day unconfirmed" : "No reset"}</span>;
  return (
    <span className="countdown">
      <span className="tabular">{formatRemaining(msRemaining)}</span>
      {approximate && <span className="approx"> approx.</span>}
    </span>
  );
}

export function DoneButton({ slug, name, rule, onDone }: { slug: string; name: string; rule: ResetRule; onDone?: () => void }) {
  const state = useLineup();
  const now = useNow();
  const { contextSafe } = useGSAP();
  const date = now ? getPuzzleDay(rule, now, userTimezone()).puzzleDate : null;
  const done = Boolean(state && date && isDone(state, slug, date));

  const celebrate = contextSafe((button: HTMLElement) => {
    if (prefersReducedMotion()) return;
    gsap
      .timeline()
      .fromTo(button, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" })
      .fromTo(button.querySelector(".tick"), { scale: 0, rotation: -50 }, { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(3)" }, 0);
  });

  return (
    <button
      type="button"
      className="done-btn"
      aria-pressed={done}
      disabled={!date}
      onClick={(e) => {
        if (!date) return;
        toggleDone(slug, date);
        if (!done) {
          celebrate(e.currentTarget);
          onDone?.();
        }
      }}
    >
      <span className="tick-box" aria-hidden="true">
        <svg className="tick" viewBox="0 0 20 20">
          <path d="m4 10.500 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="done-label">{done ? "Done" : "Mark done"}</span>
      {/* aria-pressed already says whether it's done; the name tells rows in the lineup apart. */}
      <span className="sr-only">: {name}</span>
    </button>
  );
}
