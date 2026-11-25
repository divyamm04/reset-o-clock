import { describe, expect, it } from "vitest";
import { formatRemaining, getPuzzleDay, type ResetRule } from "@/lib/puzzleDay";

const rule = (o: Partial<ResetRule> = {}): ResetRule => ({ cadence: "daily", type: "user_local_midnight", time: null, timezone: null, ...o });
const at = (iso: string, r: ResetRule, tz: string) => {
  const p = getPuzzleDay(r, new Date(iso), tz);
  return [p.puzzleDate, p.nextReset?.toISOString() ?? null];
};
const utc = rule({ type: "fixed_utc", time: "00:00" });
const et3 = rule({ type: "fixed_tz", time: "03:00", timezone: "America/New_York" });
const pt = rule({ type: "fixed_tz", time: "00:00", timezone: "America/Los_Angeles" });

describe("player's local midnight", () => {
  it("handles IST's half-hour offset", () => {
    expect(at("2026-11-25T18:29:59Z", rule(), "Asia/Kolkata")).toEqual(["2026-11-25", "2026-11-25T18:30:00.000Z"]);
    expect(at("2026-11-25T18:30:00Z", rule(), "Asia/Kolkata")).toEqual(["2026-11-26", "2026-11-26T18:30:00.000Z"]);
  });
  it("handles Nepal's 45-minute offset", () => expect(at("2026-11-25T18:15:00Z", rule(), "Asia/Kathmandu")).toEqual(["2026-11-26", "2026-11-26T18:15:00.000Z"]));
  it("handles the far east and far west on the same instant", () => {
    expect(at("2026-06-01T10:30:00Z", rule(), "Pacific/Kiritimati")[0]).toBe("2026-06-02");
    expect(at("2026-06-01T10:30:00Z", rule(), "Pacific/Pago_Pago")[0]).toBe("2026-05-31");
  });
  it("gives a 23 hour day when clocks go forward", () =>
    expect(getPuzzleDay(rule(), new Date("2026-03-08T05:00:00Z"), "America/New_York").msRemaining).toBe(23 * 3_600_000));
  it("gives a 25 hour day when clocks go back", () =>
    expect(getPuzzleDay(rule(), new Date("2026-11-01T04:00:00Z"), "America/New_York").msRemaining).toBe(25 * 3_600_000));
  it("moves forward when midnight itself is skipped", () =>
    // Santiago jumps from 00:00 to 01:00 on 2026-09-06.
    expect(at("2026-09-06T03:30:00Z", rule(), "America/Santiago")).toEqual(["2026-09-05", "2026-09-06T04:00:00.000Z"]));
  it("crosses year and leap-day boundaries", () => {
    expect(at("2026-12-31T23:30:00Z", rule(), "UTC")).toEqual(["2026-12-31", "2027-01-01T00:00:00.000Z"]);
    expect(at("2028-02-28T12:00:00Z", rule(), "UTC")[1]).toBe("2028-02-29T00:00:00.000Z");
  });
});

describe("fixed UTC", () => {
  it("ignores the player's zone", () => {
    for (const tz of ["Asia/Kolkata", "America/Los_Angeles", "Pacific/Auckland"]) expect(at("2026-11-25T23:59:00Z", utc, tz)).toEqual(["2026-11-25", "2026-11-26T00:00:00.000Z"]);
  });
  it("turns over exactly on time", () => expect(at("2026-11-26T00:00:00Z", utc, "Asia/Kolkata")[0]).toBe("2026-11-26"));
  it("belongs to the previous day before a later reset", () => expect(at("2026-11-25T09:59:00Z", rule({ type: "fixed_utc", time: "10:00" }), "UTC")).toEqual(["2026-11-24", "2026-11-25T10:00:00.000Z"]));
});

describe("fixed zone", () => {
  it("keeps 3 AM Eastern at 08:00Z in winter and 07:00Z in summer", () => {
    expect(at("2026-12-10T07:59:00Z", et3, "Asia/Kolkata")).toEqual(["2026-12-09", "2026-12-10T08:00:00.000Z"]);
    expect(at("2026-07-10T07:00:00Z", et3, "Asia/Kolkata")).toEqual(["2026-07-10", "2026-07-11T07:00:00.000Z"]);
  });
  it("crosses the spring change", () => expect(at("2026-03-07T12:00:00Z", et3, "Asia/Kolkata")[1]).toBe("2026-03-08T07:00:00.000Z"));
  it("is one day behind in India for midnight Pacific", () => expect(at("2026-11-26T04:00:00Z", pt, "Asia/Kolkata")).toEqual(["2026-11-25", "2026-11-26T08:00:00.000Z"]));
  it("resolves a repeated time to its first occurrence", () =>
    // 01:30 happens twice in New York on 2026-11-01; the first is 05:30Z.
    expect(at("2026-11-01T05:00:00Z", rule({ type: "fixed_tz", time: "01:30", timezone: "America/New_York" }), "UTC")[1]).toBe("2026-11-01T05:30:00.000Z"));
});

describe("weekly games", () => {
  const monThu = rule({ cadence: "weekly", type: "fixed_utc", time: "00:00", daysOfWeek: [1, 4] });
  it("runs from one release day to the next", () => {
    expect(at("2026-11-25T12:00:00Z", monThu, "UTC")).toEqual(["2026-11-23", "2026-11-26T00:00:00.000Z"]);
    expect(at("2026-11-29T12:00:00Z", monThu, "UTC")).toEqual(["2026-11-26", "2026-11-30T00:00:00.000Z"]);
  });
  it("wraps a single day round the week", () => expect(at("2026-11-23T00:00:00Z", rule({ cadence: "weekly", daysOfWeek: [1] }), "UTC")).toEqual(["2026-11-23", "2026-11-30T00:00:00.000Z"]));
  it("groups by week with no countdown when the day is unknown", () => expect(at("2026-11-29T12:00:00Z", rule({ cadence: "weekly" }), "UTC")).toEqual(["2026-11-23", null]));
});

describe("uncertain and open-ended games", () => {
  it("falls back to the player's midnight and says so", () => {
    const p = getPuzzleDay(rule({ type: "unknown" }), new Date("2026-11-25T10:00:00Z"), "Asia/Kolkata");
    expect(p.approximate).toBe(true);
    expect(p.nextReset?.toISOString()).toBe("2026-11-25T18:30:00.000Z");
  });
  it("marks an unknown cadence as approximate", () => expect(getPuzzleDay(rule({ cadence: "unknown" }), new Date(), "UTC").approximate).toBe(true));
  it("has no reset for unlimited games", () => expect(at("2026-11-25T20:00:00Z", rule({ cadence: "unlimited" }), "Asia/Kolkata")).toEqual(["2026-11-26", null]));
  it("never returns a reset in the past", () => {
    for (const r of [rule(), utc, et3, pt]) for (let i = 0; i < 400; i++) {
      const now = new Date(Date.UTC(2026, 0, 1) + i * 23.3 * 3_600_000);
      const ms = getPuzzleDay(r, now, "Europe/London").msRemaining ?? 0;
      expect(ms).toBeGreaterThan(0);
      expect(ms).toBeLessThanOrEqual(25 * 3_600_000);
    }
  });
});

describe("formatRemaining", () => {
  it("formats hours and days", () => {
    expect(formatRemaining(3_723_000)).toBe("01:02:03");
    expect(formatRemaining(2 * 86_400_000 + 1000)).toBe("2d 00:00:01");
    expect(formatRemaining(-5)).toBe("00:00:00");
  });
});
