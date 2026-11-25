import { Hero } from "@/components/landing/Hero";
import { Showcase } from "@/components/landing/Showcase";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getGame } from "@/lib/games";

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

export default function Home() {
  const showcase = LINEUP.map((slug) => {
    const g = getGame(slug);
    return { ...cover(slug), url: g.url, description: g.shortDescription, minutes: g.avgMinutes };
  });

  return (
    <>
      <header className="site-header">
        <a href="#top" className="wordmark">
          ResetOClock
        </a>
        <ThemeToggle />
      </header>
      <main id="top">
        <Hero wall={WALL.map(cover)} lineup={LINEUP} />
        <section id="covers" className="covers" aria-labelledby="covers-title">
          <h2 id="covers-title">Each cover plays its own game.</h2>
          <Showcase games={showcase} />
        </section>
      </main>
      <footer className="site-footer">
        <p>ResetOClock is an independent directory. Every game belongs to its makers, and every link goes to their site.</p>
      </footer>
    </>
  );
}
