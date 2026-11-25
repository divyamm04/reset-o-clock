"use client";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { usePathname, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { categoryLabel } from "@/lib/categories";
import { GameCard } from "@/components/game/GameCard";
import { applyFilters, createIndex, parseFilters, SORTS, TIMES, toQuery, type BrowseGame, type Filters } from "@/lib/browse";

const PAGE = 24;

interface BrowseProps {
  games: BrowseGame[];
  categories: { name: string; count: number }[];
}

/** Reads filters from the URL, so every view is a link you can share. */
export function Browse(props: BrowseProps) {
  return <BrowseView {...props} params={useSearchParams().toString()} />;
}

export function BrowseView({ games, categories, params }: BrowseProps & { params: string }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const index = useMemo(() => createIndex(games), [games]);
  const known = useMemo(() => categories.map((c) => c.name), [categories]);
  const filters = useMemo(() => parseFilters(new URLSearchParams(params), known), [params, known]);
  const [text, setText] = useState(filters.q);
  const [lastQ, setLastQ] = useState(filters.q);
  if (lastQ !== filters.q) {
    setLastQ(filters.q);
    if (filters.q !== text.trim()) setText(filters.q);
  }
  const deferred = useDeferredValue(filters);
  const results = useMemo(() => applyFilters(games, index, deferred), [games, index, deferred]);

  // Cards are drawn in batches as you scroll, so the first load stays small.
  const [page, setPage] = useState({ results, count: PAGE });
  const count = page.results === results ? page.count : PAGE;
  const more = useRef<HTMLButtonElement>(null);
  const showMore = () => setPage({ results, count: count + PAGE });
  useEffect(() => {
    const el = more.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setPage({ results, count: count + PAGE });
      },
      { rootMargin: "900px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [results, count]);

  const set = (patch: Partial<Filters>) => {
    const qs = toQuery({ ...filters, ...patch });
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  };
  const toggleCategory = (name: string) =>
    set({ categories: filters.categories.includes(name) ? filters.categories.filter((c) => c !== name) : [...filters.categories, name] });
  const clear = () => {
    setText("");
    set({ q: "", categories: [], max: null, daily: false });
  };
  const active = filters.categories.length + (filters.max ? 1 : 0) + (filters.daily ? 1 : 0);

  const controls = (
    <>
      <fieldset>
        <legend>Category</legend>
        <div className="chips">
          {categories.map(({ name, count }) => (
            <Chip key={name} on={filters.categories.includes(name)} onClick={() => toggleCategory(name)}>
              {categoryLabel(name)} <span className="chip-count">{count}</span>
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Time to play</legend>
        <div className="chips">
          {TIMES.map((t) => (
            <Chip key={t} on={filters.max === t} onClick={() => set({ max: filters.max === t ? null : t })}>
              {t} min or less
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Schedule</legend>
        <div className="chips">
          <Chip on={filters.daily} onClick={() => set({ daily: !filters.daily })}>
            Confirmed daily
          </Chip>
        </div>
      </fieldset>
    </>
  );

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div className="browse-bar">
          <label className="search">
            <span className="sr-only">Search games</span>
            <input
              type="search"
              value={text}
              maxLength={80}
              placeholder="Search by name, topic or category"
              onChange={(e) => {
                setText(e.target.value);
                set({ q: e.target.value.trim() });
              }}
            />
          </label>
          <label className="sort">
            <span className="sr-only">Sort games</span>
            <select value={filters.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })}>
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="filter-open"
            onClick={() => {
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            Filters{active > 0 && ` (${active})`}
          </button>
        </div>

        <div className="browse-layout">
          <aside className="browse-side" aria-label="Filters">
            {controls}
          </aside>
          <section aria-label="Games">
            <div className="browse-status">
              <p role="status">
                {results.length} {results.length === 1 ? "game" : "games"}
              </p>
              {(active > 0 || filters.q) && (
                <button type="button" className="link-btn" onClick={clear}>
                  Clear everything
                </button>
              )}
            </div>
            {results.length > 0 ? (
              <ul className="game-grid">
                {results.slice(0, count).map((g) => (
                  <li key={g.slug}>
                    <GameCard game={g} scope="browse" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <h2>Nothing matches that yet.</h2>
                <p>Try fewer filters or a shorter search. Some games are still waiting to be checked.</p>
                <button type="button" className="btn" onClick={clear}>
                  Show all games
                </button>
              </div>
            )}
            {count < results.length && (
              <button ref={more} type="button" className="filter-more" onClick={showMore}>
                Show more games
              </button>
            )}
          </section>
        </div>

        <dialog ref={dialog} className="sheet" aria-label="Filters" data-lenis-prevent onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
          <m.div className="sheet-body" initial={false} animate={{ y: open ? 0 : 48 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
            {controls}
            <button type="button" className="btn sheet-done" onClick={() => dialog.current?.close()}>
              Show {results.length} {results.length === 1 ? "game" : "games"}
            </button>
          </m.div>
        </dialog>
      </MotionConfig>
    </LazyMotion>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <m.button type="button" className="chip" aria-pressed={on} onClick={onClick} whileTap={{ scale: 0.94 }}>
      {children}
    </m.button>
  );
}
