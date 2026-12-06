// Runs against the real database, so it only runs when asked: npm run test:db
// It creates one throwaway user and deletes it (and, by cascade, its rows) at the end.
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { play, user } from "@/db/schema";
import { applyChanges, getSnapshot } from "@/lib/syncServer";

const id = `test-${Date.now()}`;
const r = (label: string) => ({ label, solved: true });

describe.runIf(process.env.RUN_DB_TESTS === "1")("sync against Postgres", () => {
  beforeAll(async () => {
    await db.insert(user).values({ id, name: "Test", email: `${id}@example.invalid` });
  });
  afterAll(async () => {
    await db.delete(user).where(eq(user.id, id));
  });

  it("stores edits and returns them", async () => {
    await applyChanges(
      id,
      [
        { k: "lineup", slugs: ["wordle", "globle", "not-a-game"], at: 10 },
        { k: "play", slug: "wordle", date: "2026-12-05", day: "2026-12-05", done: true, result: r("3/6"), at: 10 },
        { k: "like", slug: "wordle", v: true, at: 10 },
        { k: "rate", slug: "wordle", v: 4, at: 10 },
        { k: "complete", day: "2026-12-05", v: true, at: 10 },
      ],
      false,
    );
    expect(await getSnapshot(id)).toEqual({
      lineup: ["wordle", "globle"],
      plays: [{ slug: "wordle", date: "2026-12-05", day: "2026-12-05", result: r("3/6") }],
      liked: ["wordle"],
      ratings: { wordle: 4 },
      complete: ["2026-12-05"],
    });
  });

  it("lets the newest edit win whichever arrives first", async () => {
    await applyChanges(id, [{ k: "play", slug: "wordle", date: "2026-12-05", day: "2026-12-05", done: false, result: null, at: 30 }], false);
    await applyChanges(id, [{ k: "play", slug: "wordle", date: "2026-12-05", day: "2026-12-05", done: true, result: r("2/6"), at: 20 }], false);
    expect((await getSnapshot(id)).plays).toEqual([]);
    // Liking and rating the same game are separate, so neither overwrites the other.
    await applyChanges(id, [{ k: "rate", slug: "wordle", v: 5, at: 40 }], false);
    const s = await getSnapshot(id);
    expect(s.liked).toEqual(["wordle"]);
    expect(s.ratings).toEqual({ wordle: 5 });
  });

  it("merges a device's first sign-in without overwriting the account", async () => {
    await applyChanges(
      id,
      [
        { k: "lineup", slugs: ["connections", "wordle"], at: 1 },
        { k: "rate", slug: "wordle", v: 1, at: 1 },
        { k: "play", slug: "globle", date: "2026-12-04", day: "2026-12-04", done: true, result: null, at: 1 },
      ],
      true,
    );
    const s = await getSnapshot(id);
    expect(s.lineup).toEqual(["wordle", "globle", "connections"]);
    expect(s.ratings.wordle).toBe(5);
    expect(s.plays).toContainEqual({ slug: "globle", date: "2026-12-04", day: "2026-12-04", result: null });
  });

  it("caps times from a clock set in the future", async () => {
    await applyChanges(id, [{ k: "like", slug: "globle", v: true, at: Date.now() + 10 ** 9 }], false);
    await applyChanges(id, [{ k: "like", slug: "globle", v: false, at: Date.now() + 1000 }], false);
    expect((await getSnapshot(id)).liked).not.toContain("globle");
  });

  it("deletes everything with the user", async () => {
    await db.delete(user).where(eq(user.id, id));
    expect(await db.select().from(play).where(eq(play.userId, id))).toEqual([]);
  });
});
