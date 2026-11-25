import type { Metadata } from "next";
import Link from "next/link";
import { CoverArt } from "@/components/covers/CoverArt";
import { CoverTransition } from "@/components/game/CoverTransition";
import { Countdown, DoneButton } from "@/components/game/GameActions";
import { GameLog } from "@/components/game/GameLog";
import { LineupButton } from "@/components/game/LineupButton";
import { Shelf } from "@/components/game/Shelf";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { categoryLabel, categorySlug } from "@/lib/categories";
import { browseGames, getBrowseGame, getGame } from "@/lib/games";
import { resetLabel } from "@/lib/resetLabel";
import { similarGames } from "@/lib/similar";

export const dynamicParams = false;
export const generateStaticParams = () => browseGames.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getBrowseGame((await params).slug);
  const title = `${g.name}: how it works and when it resets | ResetOClock`;
  return { title, description: g.description, alternates: { canonical: `/games/${g.slug}` }, openGraph: { title, description: g.description } };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const g = getBrowseGame(slug);
  const { maxGuesses } = getGame(slug);
  const category = g.categories[0] ?? "Other";
  const reportEmail = process.env.NEXT_PUBLIC_REPORT_EMAIL;
  const report = reportEmail && `mailto:${reportEmail}?subject=${encodeURIComponent(`ResetOClock: ${g.name}`)}`;

  return (
    <>
      <SiteHeader />
      <main className="game-page">
        <div className="game-hero">
          <div className="cover-host game-hero-cover">
            <CoverTransition slug={g.slug}>
              <div className="game-cover is-playing">
                <CoverArt game={{ slug: g.slug, name: g.name, category }} scope="page" />
              </div>
            </CoverTransition>
          </div>
          <div className="game-info">
            <h1>{g.name}</h1>
            <p className="game-lede">{g.description}</p>
            <div className="game-actions">
              <a className="btn" href={g.url} target="_blank" rel="noopener noreferrer">
                Play on the official site
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <LineupButton slug={g.slug} name={g.name} />
              <DoneButton slug={g.slug} name={g.name} rule={g.reset} />
            </div>
            <dl className="facts">
              <div className="fact-main">
                <dt>Next puzzle in</dt>
                <dd>
                  <Countdown rule={g.reset} />
                </dd>
                <dd className="fact-note">{resetLabel(g.reset)}</dd>
              </div>
              <div>
                <dt>Time to play</dt>
                <dd>About {g.minutes} min</dd>
              </div>
              {maxGuesses && (
                <div>
                  <dt>Guesses</dt>
                  <dd>{maxGuesses}</dd>
                </div>
              )}
              <div>
                <dt>Category</dt>
                <dd>
                  {g.categories.map((c, i) => (
                    <span key={c}>
                      {i > 0 && ", "}
                      <Link href={`/category/${categorySlug(c)}`} className="inline-link">
                        {categoryLabel(c)}
                      </Link>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <GameLog slug={g.slug} name={g.name} rule={g.reset} />
        <section className="quick similar" aria-labelledby="similar-title">
          <div className="quick-head">
            <h2 id="similar-title">If you like {g.name}</h2>
            <Link href={`/games/${g.slug}/similar`} className="text-link">
              See more like it
            </Link>
          </div>
          <Shelf games={similarGames(g, browseGames, 8)} label={`Games similar to ${g.name}, scrolls sideways`} />
        </section>
        <p className="game-foot">
          {g.name} belongs to its makers. ResetOClock only links to it.{" "}
          {report && (
            <a href={report} className="inline-link">
              Report a problem or request removal
            </a>
          )}
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
