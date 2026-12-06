# Decisions

| What | Why | Alternatives |
|---|---|---|
| Next.js App Router, static JSON in Phase 1 | Every page can be prerendered, no database to run yet | Database from day one |
| Lenis driven by `gsap.ticker` | One frame loop, so pinned sections and smooth scroll agree | Lenis `autoRaf`, native scroll |
| One GSAP owner per element (`.tile` scroll, `.flip` intro, `.card` turnover) | Two tweens never write the same transform | A single element with overwrite rules |
| Vanta FOG on three 0.134, gated and lazy | Vanta targets r134. Skipped on touch, small screens, 4 or fewer cores, save-data, reduced motion | Custom shader |
| React Bits GlareHover, copied in | No extra dependency. Edited for lint and strict types | SpotlightCard |
| Covers are SVG with CSS animation | Sharp at any size, transform and opacity only, finished pose without JS | Lottie, video |

Licences checked 2026-11-25: Lenis MIT; GSAP standard no-charge licence (per npm); Vanta MIT; React Bits MIT + Commons Clause.

## Phase 1B

| What | Why | Alternatives |
|---|---|---|
| CSS sticky hero, GSAP only scrubs | The browser holds the section, so it can't lag a frame | ScrollTrigger `pin` |
| Card turnover is time-based, triggered by scroll | Scrubbing six flips over 250px left cards half turned | Scrubbed flips |
| `puzzleDay.ts` on `Intl` only | DST-safe without a date library in the bundle | Luxon, date-fns-tz, Temporal polyfill |
| Unknown resets fall back to local midnight, labelled "approx." | Never present a guess as fact | Hide the countdown |
| `localStorage` through one validated store, `useSyncExternalStore` | Works logged out, syncs across tabs, survives corrupt data | Context, Zustand |
| React `ViewTransition` for card to game page | Native morph, no animation library | Motion `layoutId` |
| Similar games: category overlap plus log-scaled time | Explainable, good enough until Phase 4 | Full vector model now |
| Display font self-hosted, Latin only | Google's build added about 100 KB of CSS | `next/font/google` |

## Phase 2A (no accounts)

| What | Why | Alternatives |
|---|---|---|
| Streaks stored as dates, computed on read | A stored counter can drift; dates can always be recounted | Counter fields |
| Only the parsed score is kept from a pasted result | Minimal data | Store the text |
| Heatmap: one hue, separate light and dark steps, table view | Readable without colour vision or a mouse | Chart library |
| Accounts after the first deploy | Google sign-in needs the production URL | Accounts first |

## Phase 2B (accounts and sync)

| What | Why | Alternatives |
|---|---|---|
| Better Auth with Google | Stable release, Drizzle adapter built in. The Auth.js version for this Next.js is still beta | Auth.js v5 beta, Clerk (hosted, paid at scale) |
| Neon Postgres over HTTP with Drizzle | Free tier, no connection pool to manage in serverless functions, typed queries and migration files | Supabase, Prisma |
| One row per thing (play, like, rating, completed day), each with its own change time | Two devices can be merged item by item; the latest edit wins | One JSON blob per user (a whole-document overwrite loses edits) |
| Removals stored as rows with done/liked = false | A deletion has to beat an older "done" coming from another device | Hard deletes (the other device would bring it back) |
| Browser stays the source the UI reads; edits queue and send after 1.2 s | Instant UI, works offline, fewer requests | Server round trip on every tap |
| First sign-in merges with times set to "very old" | The account's data wins any clash, but nothing on the device is lost; lineups are unioned | Ask the user to choose |
| Sign-out clears the browser copy | Shared computers | Keep it |
| No session check unless this browser signed in before | Visitors who never sign in make no extra requests and download no auth code | Check on every page |
| Google tokens, IP address and user agent not stored | We never call Google APIs; minimal data | Library defaults |
| Device times capped at server time | A wrong future clock can't win every future clash | Server-only times (would misorder offline edits) |
| Editable display name, not a unique @username | Nothing on the site is public or social, so no one needs to find a user by handle. A name avoids uniqueness checks, reserved words and impersonation rules. Cleaned (trimmed, control characters dropped, 30 characters max) on both browser and server | Unique usernames (worth it only with public profiles or friends) |
| Sign-in offered in the hero, no sign-in screen before the site | A screen in front of the landing page makes first-time visitors decide before they have seen anything, hides the content from search engines and slows the first paint. Guests can use everything | Sign-in or guest screen on first visit |
| Saves automatically; other devices refresh when their tab is focused again | No "Sync now" chore, and no background polling that keeps the database awake. "Try again" appears only when a save fails | Manual sync button, polling every N seconds |

## Phase 4 (recommendations)

| What | Why | Alternatives |
|---|---|---|
| Content-based, item-to-item, computed in the browser | Works for guests, sends nothing about taste anywhere, no cold server. Reuses the same similarity as "If you like X" | Collaborative filtering (needs many users first), embeddings or an ML model (overkill for 148 games) |
| Weights: like +3, rating (r-3)×1.5, lineup +2, recent plays up to +3 | Ratings below 3 push similar games down; old plays fade after 30 days | Equal weights |
| MMR re-ranking plus at most half the slots per main category | Without it, 40+ word games crowd out everything for a Wordle fan; MMR alone over-corrected | Top-N by score only |
| Nothing shown without at least one positive signal | No made-up picks or fake popularity | Show "popular" games (we have no real popularity data) |

## Phase 6 (polish)

| What | Why | Alternatives |
|---|---|---|
| One mark (clock with a reset arrow), geometry shared by header, favicon, app icons and link preview | One source, so every size matches; icons are generated from it | Separate hand-drawn icon files |
| Installable with a web manifest only, no service worker | Chrome, Edge and iOS install without one; a caching worker risks serving stale game data and adds bugs for little gain | Offline-first service worker |
| Install opens on /lineup | That is what someone opening the app each day wants | Open on the home page |
| Toggle buttons keep visible text and add the game name as hidden text | Their accessible name now starts with what is on screen, so voice control can match it (Lighthouse label-content-name-mismatch) | aria-label replacing the text |
| No custom domain, no new covers | ₹0 budget; covers for 140 games are a large art job | Paid domain, commissioned art |
