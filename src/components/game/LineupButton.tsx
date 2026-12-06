"use client";
import { toggleInLineup, useLineup } from "@/lib/lineup";

export function LineupButton({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const state = useLineup();
  const on = state?.lineup.includes(slug) ?? false;
  return (
    <button
      type="button"
      className={compact ? "add-dot" : "btn btn-quiet"}
      aria-pressed={on}
      // Icon only: the label is the whole name. With text, the name starts with the visible words,
      // so voice control ("click Add to my lineup") still finds it.
      aria-label={compact ? (on ? `Remove ${name} from your lineup` : `Add ${name} to your lineup`) : undefined}
      title={on ? "Remove from lineup" : "Add to lineup"}
      onClick={() => toggleInLineup(slug)}
    >
      {compact ? (
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d={on ? "m4 10.500 4 4 8-9" : "M10 4v12M4 10h12"} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <>
          {on ? "In your lineup" : "Add to my lineup"}
          <span className="sr-only">: {name}</span>
        </>
      )}
    </button>
  );
}

export function LineupNavCount() {
  const n = useLineup()?.lineup.length ?? 0;
  return n > 0 ? <span className="nav-count">{n}</span> : null;
}
