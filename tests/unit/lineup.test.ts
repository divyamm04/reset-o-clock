import { describe, expect, it } from "vitest";
import { categorySlug, fromCategorySlug } from "@/lib/categories";
import { browseGames, categoryCounts, games } from "@/lib/games";
import { EMPTY, parseState } from "@/lib/lineup";
import { similarGames, similarity } from "@/lib/similar";

describe("stored lineup", () => {
  it("survives missing and corrupt data", () => {
    for (const raw of [null, "", "{", "null", "[]", '"x"', "7"]) expect(parseState(raw)).toEqual(EMPTY);
  });
  it("drops invalid entries and duplicates", () =>
    expect(parseState('{"lineup":["a","a",4,null,"b"],"plays":{"a":["2026-01-01","nope",3],"b":9}}')).toEqual({
      ...EMPTY,
      lineup: ["a", "b"],
      plays: { a: ["2026-01-01"], b: [] },
    }));
});

describe("stored results and ratings", () => {
  it("keeps only valid entries", () =>
    expect(
      parseState(
        '{"results":{"w":{"2026-01-01":{"label":"3/6","solved":true},"bad":{"label":"x","solved":true},"2026-01-02":{"label":4}}},"ratings":{"a":5,"b":9,"c":"3"},"log":{"2026-01-01":["w","w"],"x":["w"]},"complete":["2026-01-01","q"],"liked":["a",1]}',
      ),
    ).toEqual({
      ...EMPTY,
      results: { w: { "2026-01-01": { label: "3/6", solved: true } } },
      ratings: { a: 5 },
      log: { "2026-01-01": ["w"] },
      complete: ["2026-01-01"],
      liked: ["a"],
    }));
});

describe("similar games", () => {
  const worldle = browseGames.find((g) => g.slug === "worldle")!;
  const globle = browseGames.find((g) => g.slug === "globle")!;
  const queens = browseGames.find((g) => g.slug === "queens")!;
  it("ranks the same category above a different one", () => expect(similarity(worldle, globle)).toBeGreaterThan(similarity(worldle, queens)));
  it("never suggests the game itself or archive games", () => {
    const list = similarGames(worldle, browseGames, 12);
    expect(list).toHaveLength(12);
    expect(list.every((s) => s.game.slug !== "worldle" && s.game.tier !== "archive" && s.reason)).toBe(true);
  });
});

describe("data for pages", () => {
  it("gives every category a unique, reversible slug", () => {
    const slugs = categoryCounts.map((c) => categorySlug(c.name));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of categoryCounts) expect(fromCategorySlug(categorySlug(c.name), categoryCounts.map((x) => x.name))).toBe(c.name);
  });
  it("uses valid time zones and times for fixed resets", () => {
    for (const g of games) {
      if (g.resetTimezone) expect(() => new Intl.DateTimeFormat("en", { timeZone: g.resetTimezone! })).not.toThrow();
      if (g.resetType.startsWith("fixed")) expect(g.resetTime).toMatch(/^\d{2}:\d{2}$/);
      if (g.resetType !== "unknown") expect(g.resetSource).toBeTruthy();
    }
  });
});
