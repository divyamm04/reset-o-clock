import "server-only";
import { and, eq, gt, or, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { z } from "zod";
import { db } from "@/db";
import { completeDay, gamePref, lineup, play } from "@/db/schema";
import { games } from "./games";
import { coalesce, type Change, type Snapshot } from "./syncModel";

const known = new Set(games.map((g) => g.slug));
const MAX_LINEUP = 60;
const slug = z.string().max(80).refine((s) => known.has(s), "unknown game");
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const at = z.number().int().nonnegative();

const change = z.discriminatedUnion("k", [
  z.object({ k: z.literal("lineup"), slugs: z.array(z.string().max(80)).max(200), at }),
  z.object({ k: z.literal("play"), slug, date: day, day, done: z.boolean(), result: z.object({ label: z.string().max(24), solved: z.boolean() }).nullable(), at }),
  z.object({ k: z.literal("like"), slug, v: z.boolean(), at }),
  z.object({ k: z.literal("rate"), slug, v: z.number().int().min(0).max(5), at }),
  z.object({ k: z.literal("complete"), day, v: z.boolean(), at }),
]);

export const syncBody = z.object({
  changes: z.array(z.unknown()).max(5000),
  import: z.boolean().optional(),
});

/** Keeps the valid changes and drops the rest (e.g. a game removed from the directory since). */
export const validChanges = (raw: unknown[]): Change[] =>
  raw.flatMap((c) => {
    const r = change.safeParse(c);
    return r.success ? [r.data] : [];
  });

const cleanLineup = (slugs: string[]) => [...new Set(slugs.filter((s) => known.has(s)))].slice(0, MAX_LINEUP);

/**
 * Writes changes so that, for each item, the most recent edit wins no matter which
 * device sends first. A device clock set in the future can't win forever: times are capped at now.
 */
export async function applyChanges(userId: string, raw: Change[], isImport: boolean) {
  const now = Date.now();
  const changes = coalesce(raw.map((c) => ({ ...c, at: Math.min(c.at, now) })));
  const ops: BatchItem<"pg">[] = [];
  const of = <K extends Change["k"]>(k: K) => changes.filter((c): c is Extract<Change, { k: K }> => c.k === k);

  const nextLineup = of("lineup").at(-1);
  if (nextLineup) {
    if (isImport) {
      // A device's first sign-in adds its games to the account's lineup instead of replacing it.
      const [existing] = await db.select({ slugs: lineup.slugs }).from(lineup).where(eq(lineup.userId, userId));
      const slugs = cleanLineup([...(existing?.slugs ?? []), ...nextLineup.slugs]);
      ops.push(db.insert(lineup).values({ userId, slugs, updatedAt: now }).onConflictDoUpdate({ target: lineup.userId, set: { slugs, updatedAt: now } }));
    } else {
      ops.push(
        db
          .insert(lineup)
          .values({ userId, slugs: cleanLineup(nextLineup.slugs), updatedAt: nextLineup.at })
          .onConflictDoUpdate({ target: lineup.userId, set: { slugs: sql`excluded.slugs`, updatedAt: sql`excluded.updated_at` }, setWhere: sql`excluded.updated_at > ${lineup.updatedAt}` }),
      );
    }
  }

  const plays = of("play");
  if (plays.length > 0) {
    ops.push(
      db
        .insert(play)
        .values(plays.map((p) => ({ userId, slug: p.slug, puzzleDate: p.date, day: p.day, done: p.done, label: p.result?.label ?? null, solved: p.result?.solved ?? null, updatedAt: p.at })))
        .onConflictDoUpdate({
          target: [play.userId, play.slug, play.puzzleDate],
          set: { day: sql`excluded.day`, done: sql`excluded.done`, label: sql`excluded.label`, solved: sql`excluded.solved`, updatedAt: sql`excluded.updated_at` },
          setWhere: sql`excluded.updated_at > ${play.updatedAt}`,
        }),
    );
  }

  const likes = of("like");
  if (likes.length > 0) {
    ops.push(
      db
        .insert(gamePref)
        .values(likes.map((l) => ({ userId, slug: l.slug, liked: l.v, likedAt: l.at })))
        .onConflictDoUpdate({ target: [gamePref.userId, gamePref.slug], set: { liked: sql`excluded.liked`, likedAt: sql`excluded.liked_at` }, setWhere: sql`excluded.liked_at > ${gamePref.likedAt}` }),
    );
  }

  const ratings = of("rate");
  if (ratings.length > 0) {
    ops.push(
      db
        .insert(gamePref)
        .values(ratings.map((r) => ({ userId, slug: r.slug, rating: r.v, ratingAt: r.at })))
        .onConflictDoUpdate({ target: [gamePref.userId, gamePref.slug], set: { rating: sql`excluded.rating`, ratingAt: sql`excluded.rating_at` }, setWhere: sql`excluded.rating_at > ${gamePref.ratingAt}` }),
    );
  }

  const days = of("complete");
  if (days.length > 0) {
    ops.push(
      db
        .insert(completeDay)
        .values(days.map((d) => ({ userId, day: d.day, done: d.v, updatedAt: d.at })))
        .onConflictDoUpdate({ target: [completeDay.userId, completeDay.day], set: { done: sql`excluded.done`, updatedAt: sql`excluded.updated_at` }, setWhere: sql`excluded.updated_at > ${completeDay.updatedAt}` }),
    );
  }

  const [first, ...rest] = ops;
  // One round trip, all or nothing.
  if (first) await db.batch([first, ...rest]);
}

export async function getSnapshot(userId: string): Promise<Snapshot> {
  const [lineups, plays, prefs, days] = await db.batch([
    db.select({ slugs: lineup.slugs }).from(lineup).where(eq(lineup.userId, userId)),
    db.select({ slug: play.slug, date: play.puzzleDate, day: play.day, label: play.label, solved: play.solved }).from(play).where(and(eq(play.userId, userId), eq(play.done, true))),
    db.select({ slug: gamePref.slug, liked: gamePref.liked, rating: gamePref.rating }).from(gamePref).where(and(eq(gamePref.userId, userId), or(eq(gamePref.liked, true), gt(gamePref.rating, 0)))),
    db.select({ day: completeDay.day }).from(completeDay).where(and(eq(completeDay.userId, userId), eq(completeDay.done, true))),
  ]);
  return {
    lineup: cleanLineup(lineups[0]?.slugs ?? []),
    plays: plays.map((p) => ({ slug: p.slug, date: p.date, day: p.day, result: p.label !== null && p.solved !== null ? { label: p.label, solved: p.solved } : null })),
    liked: prefs.filter((p) => p.liked).map((p) => p.slug),
    ratings: Object.fromEntries(prefs.filter((p) => p.rating > 0).map((p) => [p.slug, p.rating])),
    complete: days.map((d) => d.day).sort(),
  };
}
