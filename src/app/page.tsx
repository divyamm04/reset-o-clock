import Link from "next/link";
import { Shelf } from "@/components/game/Shelf";
import { CategoryWall } from "@/components/landing/CategoryWall";
import { Hero } from "@/components/landing/Hero";
import { Showcase } from "@/components/landing/Showcase";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { categoryStyle } from "@/lib/categories";
import { browseGames, categoryCounts, getGame } from "@/lib/games";

const LINEUP = ["wordle", "globle", "connections", "bandle", "queens", "minute-cryptic"];
const WALL = [
  "squaredle", "wordle", "travle", "murdle",
  "bandle", "krillion", "connections", "nerdle",
  "metazooa", "globle", "framed", "queens",
  "pokedoku", "waffle", "minute-cryptic", "stumple",
];

const cover = (slug: string) => {
  const g = getGame(slug);
  return { slug: g.slug, name: g.name, category: g.categories[0] ?? "Other" };
};

const QUICK_LIMIT = 10;

/** One short featured game per category, so the shelf isn't all word games. */
function quickPicks() {
  const seen = new Set<string>();
  return browseGames
    .filter((g) => {
      const category = g.categories[0] ?? "Other";
      if (g.minutes > 3 || g.tier !== "featured" || LINEUP.includes(g.slug) || seen.has(category)) return false;
      seen.add(category);
      return true;
    })
    .slice(0, QUICK_LIMIT);
}

export default function Home() {
  const showcase = LINEUP.map((slug) => {
    const g = getGame(slug);
    return { ...cover(slug), url: g.url, description: g.shortDescription, minutes: g.avgMinutes };
  });
  const tiles = categoryCounts.flatMap(({ name, count }) => {
    const sample = browseGames.find((g) => g.categories[0] === name && g.tier !== "archive" && !LINEUP.includes(g.slug));
    return sample ? [{ name, count, color: categoryStyle(name).bg, sample: cover(sample.slug) }] : [];
  });

  return (
    <>
      <SiteHeader />
      <main>
        <Hero wall={WALL.map(cover)} lineup={LINEUP} />
        <section id="covers" className="covers" aria-labelledby="covers-title">
          <h2 id="covers-title">Each cover plays its own game.</h2>
          <Showcase games={showcase} />
        </section>
        <section className="quick" aria-labelledby="quick-title">
          <div className="quick-head">
            <h2 id="quick-title">Got three minutes?</h2>
            <Link href="/browse?max=3" className="text-link">
              All games of 3 min or less
            </Link>
          </div>
          <Shelf games={quickPicks()} label="Short games, scrolls sideways" />
        </section>
        <section className="cats" aria-labelledby="cats-title">
          <h2 id="cats-title">Start with what you like.</h2>
          <CategoryWall tiles={tiles} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
