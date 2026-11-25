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
