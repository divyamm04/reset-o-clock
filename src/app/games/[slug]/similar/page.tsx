import type { Metadata } from "next";
import Link from "next/link";
import { GameCard } from "@/components/game/GameCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { browseGames, getBrowseGame } from "@/lib/games";
import { similarGames } from "@/lib/similar";

export const dynamicParams = false;
export const generateStaticParams = () => browseGames.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getBrowseGame((await params).slug);
  const title = `Games like ${g.name} | ResetOClock`;
  const description = `Daily games similar to ${g.name}, each with a short description and how long it takes.`;
  return { title, description, alternates: { canonical: `/games/${g.slug}/similar` }, openGraph: { title, description } };
}

export default async function SimilarPage({ params }: Props) {
  const g = getBrowseGame((await params).slug);
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>Games like {g.name}</h1>
        <p className="page-lede">
          Picked by category and play time.{" "}
          <Link href={`/games/${g.slug}`} className="inline-link">
            Back to {g.name}
          </Link>
        </p>
        <ul className="game-grid page-grid">
          {similarGames(g, browseGames, 12).map(({ game, reason }) => (
            <li key={game.slug}>
              <GameCard game={game} scope="sim" note={reason} />
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
