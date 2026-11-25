import { describe, expect, it } from "vitest";
import type { ResetRule } from "@/lib/puzzleDay";
import { parseShare } from "@/lib/shareParser";
import { currentStreak, localDay, longestStreak, previousDay, previousPuzzle } from "@/lib/streaks";

const weekly = (daysOfWeek?: number[]): ResetRule => ({ cadence: "weekly", type: "unknown", time: null, timezone: null, daysOfWeek });

describe("streaks", () => {
  it("counts back from today", () => expect(currentStreak(["2026-03-01", "2026-02-28", "2026-02-27"], "2026-03-01", previousDay)).toBe(3));
  it("survives until today's puzzle is missed", () => {
    expect(currentStreak(["2026-01-01", "2026-01-02"], "2026-01-03", previousDay)).toBe(2);
    expect(currentStreak(["2026-01-01", "2026-01-02"], "2026-01-04", previousDay)).toBe(0);
  });
  it("crosses a leap day and ignores duplicates and order", () => expect(longestStreak(["2028-03-01", "2028-02-28", "2028-02-29", "2028-02-29"], previousDay)).toBe(3));
  it("finds the longest of several runs", () => expect(longestStreak(["2026-01-01", "2026-01-05", "2026-01-06", "2026-01-07", "2026-02-01"], previousDay)).toBe(3));
  it("is zero with no plays", () => {
    expect(currentStreak([], "2026-01-01", previousDay)).toBe(0);
    expect(longestStreak([], previousDay)).toBe(0);
  });
  it("steps between weekly releases", () => {
    expect(currentStreak(["2026-11-23", "2026-11-19", "2026-11-16"], "2026-11-26", previousPuzzle(weekly([1, 4])))).toBe(3);
    expect(currentStreak(["2026-11-23", "2026-11-16"], "2026-11-23", previousPuzzle(weekly()))).toBe(2);
  });
  it("uses the device's calendar day", () => expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05"));
});

describe("share parsing", () => {
  it.each([
    ["wordle", "Wordle 1,983 4/6*\n\n⬛🟨⬛⬛⬛", "4/6", true],
    ["wordle", "Wordle 1,983 X/6", "X/6", false],
    ["worldle", "#Worldle #1401 2/6 (100%)", "2/6", true],
    ["connections", "Connections\nPuzzle #900\n🟨🟨🟨🟨\n🟩🟦🟩🟩\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪", "1 mistake", true],
    ["connections", "🟪🟪🟪🟪\n🟦🟦🟦🟦\n🟩🟩🟩🟩\n🟨🟨🟨🟨", "Perfect", true],
    ["connections", "🟨🟩🟦🟪\n🟨🟩🟦🟪\n🟨🟩🟦🟪\n🟨🟩🟦🟪", "Not solved", false],
    ["queens", "Queens #512 | 0:47 👑", "0:47", true],
    ["framed", "Framed #1200\n🎥 🟥 🟥 🟩 ⬛ ⬛ ⬛", "3/6", true],
    ["framed", "🎥 🟥 🟥 🟥 🟥 🟥 🟥", "X/6", false],
    ["globle", "🌎 Nov 25, 2026 🌍\n🟧🟥🟩 = 3", "3 guesses", true],
    ["contexto", "I played contexto.me #1100 and got it in 1 guesses.", "1 guess", true],
  ])("%s reads %j", (slug, text, label, solved) => expect(parseShare(slug, text)).toEqual({ label, solved }));

  it.each([
    ["wordle", ""], ["wordle", "hello"], ["wordle", "played on 25/11/2026"], ["wordle", "12/6"], ["wordle", "0/6"],
    ["queens", "no time here"], ["connections", "🟨🟨🟨🟨"], ["constructor", "nothing"],
  ])("%s rejects %j", (slug, text) => expect(parseShare(slug, text)).toBeNull());
});
