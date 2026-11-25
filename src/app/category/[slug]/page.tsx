import type { Metadata } from "next";
import Link from "next/link";
import { GameCard } from "@/components/game/GameCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { categoryLabel, categorySlug, categoryStyle, fromCategorySlug } from "@/lib/categories";
import { browseGames, categoryCounts } from "@/lib/games";

const names = categoryCounts.map((c) => c.name);

export const dynamicParams = false;
export const generateStaticParams = () => names.map((n) => ({ slug: categorySlug(n) }));

type Props = { params: Promise<{ slug: string }> };

const heading = (name: string) => (name === "Other" ? "Everything else" : `${categoryLabel(name)} games`);

async function load({ params }: Props) {
  const { slug } = await params;
  const name = fromCategorySlug(slug, names);
  if (!name) throw new Error(`Unknown category ${slug}`);
  return { slug, name, list: browseGames.filter((g) => g.tier !== "archive" && g.categories.includes(name)) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, name, list } = await load(props);
  const title = `${heading(name)} to play today | ResetOClock`;
  const description = `${list.length} ${categoryLabel(name).toLowerCase()} puzzles, with what each one is about and how long it takes.`;
  return { title, description, alternates: { canonical: `/category/${slug}` }, openGraph: { title, description } };
}

export default async function CategoryPage(props: Props) {
  const { name, list } = await load(props);
  return (
    <>
      <SiteHeader />
      <main>
        <div className="cat-banner" style={{ background: categoryStyle(name).bg }}>
          <h1>{heading(name)}</h1>
          <p>
            {list.length} {list.length === 1 ? "game" : "games"}.{" "}
            <Link href={`/browse?category=${encodeURIComponent(name)}`} className="inline-link">
              Filter these
            </Link>
          </p>
        </div>
        <ul className="game-grid page-grid cat-grid">
          {list.map((g) => (
            <li key={g.slug}>
              <GameCard game={g} scope="category" />
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
