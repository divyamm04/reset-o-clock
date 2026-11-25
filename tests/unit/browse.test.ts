import { describe, expect, it } from "vitest";
import { applyFilters, createIndex, parseFilters, toQuery, type BrowseGame } from "@/lib/browse";
import { games } from "@/lib/games";

const make = (name: string, o: Partial<BrowseGame> = {}): BrowseGame => ({
  slug: name.toLowerCase(), name, url: "https://example.com", description: "", categories: ["Word"], minutes: 5, daily: true, reset: { cadence: "daily", type: "unknown", time: null, timezone: null }, tier: "standard", ...o,
});
const list = [
  make("Zed", { tier: "featured" }),
  make("Alpha", { minutes: 3, daily: false }),
  make("Globe", { categories: ["Geography", "History"], minutes: 10 }),
  make("Hidden", { tier: "archive" }),
];
const index = createIndex(list);
const run = (qs: string) => applyFilters(list, index, parseFilters(new URLSearchParams(qs), ["Word", "Geography", "History"])).map((g) => g.name);

describe("browse filters", () => {
  it("puts featured games first and hides archive games", () => expect(run("")).toEqual(["Zed", "Alpha", "Globe"]));
  it("finds archive games by search", () => expect(run("q=hidden")).toEqual(["Hidden"]));
  it("tolerates typos", () => expect(run("q=glbe")).toContain("Globe"));
  it("matches secondary categories", () => expect(run("category=History")).toEqual(["Globe"]));
  it("treats several categories as either/or", () => expect(run("category=Word&category=Geography")).toHaveLength(3));
  it("filters by time and cadence together", () => expect(run("max=5&daily=1")).toEqual(["Zed"]));
  it("sorts", () => {
    expect(run("sort=az")).toEqual(["Alpha", "Globe", "Zed"]);
    expect(run("sort=shortest")[0]).toBe("Alpha");
  });
  it("ignores junk parameters", () => expect(run("category=Nope&max=99&sort=evil")).toHaveLength(3));
  it("round-trips through the URL", () => {
    const qs = "q=map&category=Geography&max=3&daily=1&sort=az";
    expect(toQuery(parseFilters(new URLSearchParams(qs), ["Geography"]))).toBe(qs);
  });
});

describe("seed data", () => {
  it("has unique slugs and https links", () => {
    expect(new Set(games.map((g) => g.slug)).size).toBe(games.length);
    expect(games.every((g) => g.url.startsWith("https://"))).toBe(true);
  });
});
