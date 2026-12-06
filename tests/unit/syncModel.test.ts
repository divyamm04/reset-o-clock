import { describe, expect, it } from "vitest";
import type { LineupState } from "@/lib/lineup";
import { applyChange, cleanName, coalesce, diff, EMPTY_STATE, fromSnapshot, importChanges, type Change } from "@/lib/syncModel";

const TODAY = "2026-12-06";

/** Same data, ignoring order and empty leftovers. */
function norm(s: LineupState) {
  const nonEmpty = <T>(o: Record<string, T[] | Record<string, unknown>>) =>
    Object.fromEntries(
      Object.entries(o)
        .filter(([, v]) => (Array.isArray(v) ? v.length > 0 : Object.keys(v).length > 0))
        .map(([k, v]) => [k, Array.isArray(v) ? [...v].sort() : v])
        .sort(([a], [b]) => String(a).localeCompare(String(b))),
    );
  return { lineup: s.lineup, plays: nonEmpty(s.plays), results: nonEmpty(s.results), liked: [...s.liked].sort(), ratings: s.ratings, complete: [...s.complete].sort() };
}

const replay = (prev: LineupState, next: LineupState) => diff(prev, next, 5, TODAY).reduce(applyChange, prev);

const base: LineupState = {
  lineup: ["wordle", "globle"],
  plays: { wordle: ["2026-12-04", "2026-12-05"], globle: ["2026-12-05"] },
  log: { "2026-12-04": ["wordle"], "2026-12-05": ["wordle", "globle"] },
  complete: ["2026-12-05"],
  results: { wordle: { "2026-12-05": { label: "3/6", solved: true } } },
  liked: ["wordle"],
  ratings: { globle: 4 },
};

describe("diff and applyChange", () => {
  it("finds nothing when nothing changed", () => expect(diff(base, base, 1, TODAY)).toEqual([]));

  it("replays every kind of edit to the same result", () => {
    const next: LineupState = {
      lineup: ["globle", "connections"],
      plays: { wordle: ["2026-12-04", "2026-12-06"], connections: ["2026-12-06"] },
      log: { "2026-12-04": ["wordle"], "2026-12-06": ["wordle", "connections"] },
      complete: ["2026-12-06"],
      results: { wordle: { "2026-12-06": { label: "X/6", solved: false } } },
      liked: ["globle"],
      ratings: { wordle: 2 },
    };
    expect(norm(replay(base, next))).toEqual(norm(next));
  });

  it("records an unmark as a removal", () => {
    const next = { ...base, plays: { ...base.plays, globle: [] } };
    expect(diff(base, next, 9, TODAY)).toEqual([{ k: "play", slug: "globle", date: "2026-12-05", day: "2026-12-05", done: false, result: null, at: 9 }]);
  });

  it("sends a changed score for a game already done", () => {
    const next = { ...base, results: { wordle: { "2026-12-05": { label: "2/6", solved: true } } } };
    const [c] = diff(base, next, 9, TODAY);
    expect(c).toMatchObject({ k: "play", slug: "wordle", date: "2026-12-05", done: true, result: { label: "2/6" } });
  });

  it("stamps a play with the day it was marked, from the log", () => {
    const [c] = importChanges({ ...EMPTY_STATE, plays: { wordle: ["2026-12-04"] }, log: { "2026-12-05": ["wordle"] } }, TODAY);
    expect(c).toMatchObject({ k: "play", day: "2026-12-05", at: 1 });
  });
});

describe("cleanName", () => {
  it("trims, collapses spaces, drops control characters and caps the length", () => {
    expect(cleanName("  Divyam \n  J\u0000 ")).toBe("Divyam J");
    expect(cleanName("   ")).toBe("");
    expect(cleanName("x".repeat(50))).toHaveLength(30);
  });
});

describe("coalesce", () => {
  it("keeps only the latest change per item", () => {
    const a: Change = { k: "like", slug: "wordle", v: true, at: 1 };
    const b: Change = { k: "like", slug: "wordle", v: false, at: 2 };
    const c: Change = { k: "rate", slug: "wordle", v: 3, at: 1 };
    expect(coalesce([a, c, b])).toEqual([c, b]);
    expect(coalesce([b, a])).toEqual([b]);
  });
});

describe("fromSnapshot", () => {
  it("rebuilds plays, the heatmap log and scores", () => {
    const s = fromSnapshot({
      lineup: ["wordle"],
      plays: [
        { slug: "wordle", date: "2026-12-05", day: "2026-12-05", result: { label: "3/6", solved: true } },
        { slug: "wordle", date: "2026-12-04", day: "2026-12-05", result: null },
      ],
      liked: [],
      ratings: {},
      complete: [],
    });
    expect(s.plays.wordle).toEqual(["2026-12-04", "2026-12-05"]);
    expect(s.log["2026-12-05"]).toEqual(["wordle"]);
    expect(s.results.wordle).toEqual({ "2026-12-05": { label: "3/6", solved: true } });
  });

  it("round-trips a state through import changes", () => {
    const snap = {
      lineup: base.lineup,
      plays: importChanges(base, TODAY).flatMap((c) => (c.k === "play" ? [{ slug: c.slug, date: c.date, day: c.day, result: c.result }] : [])),
      liked: base.liked,
      ratings: base.ratings,
      complete: base.complete,
    };
    expect(norm(fromSnapshot(snap))).toEqual(norm(base));
  });
});
