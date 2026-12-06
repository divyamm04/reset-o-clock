import { bigint, boolean, date, index, pgTable, primaryKey, smallint, text, timestamp, varchar } from "drizzle-orm/pg-core";

// Better Auth's tables. Field names must match what it expects.
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// App data. Every row carries the time it was last changed on the device that changed it
// (milliseconds), so two devices can be merged with "latest change wins".
// Removals are kept as rows with done/liked = false so they sync too.
const owner = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });
const changedAt = (name = "updated_at") => bigint(name, { mode: "number" }).notNull();

export const lineup = pgTable("lineup", {
  userId: owner().primaryKey(),
  slugs: text("slugs").array().notNull(),
  updatedAt: changedAt(),
});

export const play = pgTable(
  "play",
  {
    userId: owner(),
    slug: varchar("slug", { length: 80 }).notNull(),
    /** The game's own puzzle day. */
    puzzleDate: date("puzzle_date", { mode: "string" }).notNull(),
    /** The player's calendar day when they marked it done, for the heatmap. */
    day: date("day", { mode: "string" }).notNull(),
    done: boolean("done").notNull(),
    label: varchar("label", { length: 24 }),
    solved: boolean("solved"),
    updatedAt: changedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.slug, t.puzzleDate] })],
);

export const gamePref = pgTable(
  "game_pref",
  {
    userId: owner(),
    slug: varchar("slug", { length: 80 }).notNull(),
    liked: boolean("liked").notNull().default(false),
    likedAt: changedAt("liked_at").default(0),
    /** 0 means not rated. */
    rating: smallint("rating").notNull().default(0),
    ratingAt: changedAt("rating_at").default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.slug] })],
);

export const completeDay = pgTable(
  "complete_day",
  {
    userId: owner(),
    day: date("day", { mode: "string" }).notNull(),
    done: boolean("done").notNull(),
    updatedAt: changedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
