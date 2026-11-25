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
