# ResetOClock

**Every daily puzzle. Before it resets.**

A directory of 130+ daily web puzzle games (word, map, logic, music, film and more). Build the lineup you play each day, see what's left before each game's clock turns over, and keep streaks and scores. It only links out to each game, never embeds or copies it.

**Live:** https://reset-o-clock.vercel.app

![Home page](docs/screenshots/home.webp)

| Your lineup, with live reset countdowns | Picked for you |
|---|---|
| ![Lineup](docs/screenshots/lineup.webp) | ![Recommendations](docs/screenshots/picks.webp) |

<p align="center"><img src="docs/screenshots/home-phone.webp" width="300" alt="Home page on a phone"></p>

## Features

- **Browse and search** 130+ games with fuzzy search, category and length filters, and shareable filter URLs.
- **Daily lineup.** Drag to reorder, tick games off and get a live countdown to each game's own reset, in its own time zone.
- **Streaks and stats.** Streaks, a 26-week heatmap, and scores pasted straight from a game's share text.
- **Recommendations.** "Picked for you" from your likes, ratings and plays, each with a reason ("Because you like Wordle").
- **Optional accounts.** Google sign-in syncs everything across devices. Guests get the full site with data kept in their browser.
- **Installable** as an app on Android, iOS and desktop.
- **Original artwork** as SVG covers, animated for featured games and never the games' own logos.
- Dark and light themes, reduced-motion support and keyboard access throughout.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, mostly static: 470+ prerendered pages), React 19, TypeScript (strict) |
| Styling and motion | Tailwind CSS 4, GSAP with ScrollTrigger, Motion, Lenis, Vanta/three.js |
| Data | Zod-validated game catalogue; Postgres on Neon with Drizzle ORM |
| Auth | Better Auth with Google OAuth |
| Testing | Vitest (unit, plus integration tests against a real database), Lighthouse, Puppeteer |
| Hosting | Vercel (free tier) |

## How it works

### Sync across devices
The browser's own copy is always what the UI reads, so the site works offline and for guests. Once signed in:

- Every edit becomes a small **change record** in an outbox, merged so only the latest change per item is kept. It's sent about a second later as one request, and anything still waiting goes out with `sendBeacon` when the tab closes.
- The server applies changes with **last-write-wins per item** in a single atomic batch (`INSERT … ON CONFLICT DO UPDATE WHERE excluded.updated_at > updated_at`), so the order requests arrive in doesn't matter.
- **Removals are stored as rows** (`done = false`), so un-ticking a game on one device also syncs.
- On first sign-in, what the browser already has is **merged** into the account, and the account wins any clash.
- Device clocks are capped at server time, so a phone set to next year can't win every future clash.
- Other devices pull the latest when their tab is focused. There's no polling, so an idle tab makes no requests.

### Recommendations
Content-based and item-to-item, computed **in the browser**, so it works for guests and sends nothing about your taste anywhere.

1. **Signals:** like +3, rating (r − 3) × 1.5 (so low ratings push similar games *down*), lineup +2, plays in the last 30 days up to +3.
2. **Score:** for each unplayed game, the weighted average of its similarity (shared categories, main category, play length) to those games.
3. **Re-rank** with maximal marginal relevance, and no main category takes more than half the slots. Without this, a Wordle fan gets eight word games out of the 40+ on the site.
4. Nothing is shown without a real signal: no made-up "popular" lists.

### Privacy
- Visitors who never sign in make **no API requests** and don't download any auth code.
- Only name, email and what you track are stored. Google tokens, IP addresses and user agents are dropped before they reach the database.
- Deleting your account removes everything by cascading foreign keys.
- See the [privacy page](https://reset-o-clock.vercel.app/privacy).

## Performance and accessibility

Measured with Lighthouse (mobile) on the live site:

| Performance | Accessibility | Best practices | SEO | Layout shift |
|---|---|---|---|---|
| 95–98 | 100 | 100 | 100 | 0 |

Scroll and celebration animations switch off with `prefers-reduced-motion`. Controls are keyboard reachable, and their accessible names start with the visible text, so voice control can match them.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the values (see the comments in the file)
npm run db:migrate           # creates the tables
npm run dev
```

You need a Postgres URL (Neon's free tier works), a random `AUTH_SECRET` (`openssl rand -base64 32`) and a Google OAuth client with the redirect URI `http://localhost:3000/api/auth/callback/google`.

| Script | |
|---|---|
| `npm test` | Unit tests |
| `npm run test:db` | Integration tests against the real database (creates and deletes a throwaway user) |
| `npm run typecheck` / `npm run lint` | Types and lint |
| `npm run db:generate` | New migration after a schema change |

## Project structure

```
src/
  app/            routes: home, browse, games/[slug], category, lineup, stats, account, privacy, api
  components/     UI, covers (animated SVG art), landing, lineup, account
  lib/            games, lineup state, sync (client, server, shared model), recommend, auth
  db/             Drizzle schema and client
data/             game catalogue (validated with Zod at build time)
docs/decisions.md every technical decision, why, and what else was considered
```

## Ground rules

- **Link out only.** No iframes, copied puzzles, answers or spoilers. Every game belongs to its makers.
- Every game page has a "Report a problem or request removal" link.
- No invented numbers: no fake ratings, player counts or popularity.

---

Built by Divyam Joshi.
