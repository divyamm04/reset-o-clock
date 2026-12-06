import { describe, expect, it } from "vitest";
import type { BrowseGame } from "@/lib/browse";
import { EMPTY, type LineupState } from "@/lib/lineup";
import { diversify, recommend, signals } from "@/lib/recommend";

const TODAY = new Date("2026-12-06T12:00:00");

const g = (slug: string, categories: string[], minutes = 3, tier: BrowseGame["tier"] = "featured"): BrowseGame =>
  ({ slug, name: slug, url: `https://example.com/${slug}`, description: "", categories, minutes, daily: true, reset: { cadence: "daily", type: "local-midnight" }, tier }) as unknown as BrowseGame;

const all = [
  g("wordle", ["Word"]),
  g("waffle", ["Word"]),
  g("spellsy", ["Word"]),
  g("octordle", ["Word"], 10),
  g("globle", ["Geography"]),
  g("travle", ["Geography"]),
  g("worldle", ["Geography", "Visual/Image"]),
  g("nerdle", ["Math/Numbers"]),
  g("queens", ["Logic"]),
  g("old-word", ["Word"], 3, "archive"),
];

const state = (over: Partial<LineupState>): LineupState => ({ ...EMPTY, ...over });

describe("signals", () => {
  it("weighs likes, ratings, lineup and recent plays; low ratings count against", () => {
    const w = signals(
      state({ lineup: ["wordle"], liked: ["wordle"], ratings: { globle: 1, nerdle: 3 }, plays: { queens: ["2026-12-01", "2026-12-02"], waffle: ["2025-01-01"] } }),
      TODAY,
    );
    expect(w.get("wordle")).toBe(5);
    expect(w.get("globle")).toBe(-3);
    expect(w.has("nerdle")).toBe(false); // 3 stars is neutral
    expect(w.get("queens")).toBeCloseTo(0.8);
    expect(w.has("waffle")).toBe(false); // played too long ago
  });
});

describe("recommend", () => {
  it("returns nothing without a positive signal, so no made-up picks", () => {
    expect(recommend(all, EMPTY, TODAY)).toEqual([]);
    expect(recommend(all, state({ ratings: { wordle: 1 } }), TODAY)).toEqual([]);
  });

  it("puts games like the ones you like first and says why", () => {
    const [first] = recommend(all, state({ liked: ["wordle"] }), TODAY);
    expect(first?.game.categories[0]).toBe("Word");
    expect(first?.because).toBe("wordle");
  });

  it("never suggests what you already have, rated, played, or archived games", () => {
    const s = state({ lineup: ["wordle"], ratings: { waffle: 4 }, plays: { spellsy: ["2026-12-05"] } });
    const slugs = recommend(all, s, TODAY, 20).map((p) => p.game.slug);
    expect(slugs).not.toContain("wordle");
    expect(slugs).not.toContain("waffle");
    expect(slugs).not.toContain("spellsy");
    expect(slugs).not.toContain("old-word");
  });

  it("pushes down games like the ones you rated badly", () => {
    const liked = recommend(all, state({ liked: ["wordle", "globle"] }), TODAY, 20).map((p) => p.game.slug);
    const disliked = recommend(all, state({ liked: ["wordle"], ratings: { globle: 1 } }), TODAY, 20).map((p) => p.game.slug);
    expect(liked).toContain("travle");
    // Either gone, or further down than when Globle was liked.
    const rank = disliked.indexOf("travle");
    expect(rank === -1 || rank > liked.indexOf("travle")).toBe(true);
  });
});

describe("diversify", () => {
  it("mixes in a different kind of game instead of filling every slot with one", () => {
    const ranked = [
      { game: all[1]!, because: "x", score: 0.9 },
      { game: all[2]!, because: "x", score: 0.88 },
      { game: all[4]!, because: "x", score: 0.8 },
    ];
    expect(diversify(ranked, 2).map((p) => p.game.slug)).toEqual(["waffle", "globle"]);
  });

  it("reaches past a long run of one kind", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ game: g(`w${i}`, ["Word"]), because: "x", score: 0.9 - i * 0.001 }));
    const ranked = [...many, { game: all[8]!, because: "x", score: 0.5 }];
    expect(diversify(ranked, 3).map((p) => p.game.slug)).toContain("queens");
  });
});
