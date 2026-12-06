import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { SITE_URL } from "./site";
import { cleanName } from "./syncModel";

const need = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set. Add it to .env.local (see .env.example).`);
  return v;
};

/** Google gives us tokens for calling its APIs. We never call them, so we don't keep them. */
const withoutTokens = <T extends Record<string, unknown>>(data: T) => ({
  data: { ...data, accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null },
});

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || SITE_URL,
  secret: need("AUTH_SECRET"),
  trustedOrigins: [SITE_URL, "http://localhost:3000"],
  database: drizzleAdapter(db, { provider: "pg", schema }),
  socialProviders: {
    google: {
      clientId: need("AUTH_GOOGLE_ID"),
      clientSecret: need("AUTH_GOOGLE_SECRET"),
      prompt: "select_account",
    },
  },
  user: { deleteUser: { enabled: true } },
  account: { updateAccountOnSignIn: false },
  session: {
    expiresIn: 60 * 60 * 24 * 60,
    // A signed cookie answers "who is this?" for five minutes without asking the database.
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  telemetry: { enabled: false },
  databaseHooks: {
    // The name is shown on the site, so it is cleaned the same way whether it came from Google or the account page.
    user: {
      create: { before: async (u) => ({ data: { ...u, name: cleanName(u.name) || "Player" } }) },
      update: {
        before: async (u) => {
          if (u.name === undefined) return { data: u };
          const name = cleanName(String(u.name));
          return name ? { data: { ...u, name } } : false;
        },
      },
    },
    account: {
      create: { before: async (a) => withoutTokens(a) },
      update: { before: async (a) => withoutTokens(a) },
    },
    // IP and browser are used for rate limiting at sign-in, but not stored.
    session: { create: { before: async (s) => ({ data: { ...s, ipAddress: null, userAgent: null } }) } },
  },
  plugins: [nextCookies()],
});
