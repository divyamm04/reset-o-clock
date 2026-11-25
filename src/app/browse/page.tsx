import type { Metadata } from "next";
import { Suspense } from "react";
import { Browse, BrowseView } from "@/components/browse/Browse";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { browseGames, categoryCounts } from "@/lib/games";

export const metadata: Metadata = {
  title: "Browse daily puzzle games | ResetOClock",
  description: "Search and filter daily word, map, logic, music, film and number games by category and time to play.",
};

export default function BrowsePage() {
  const props = { games: browseGames, categories: categoryCounts };
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>What are you in the mood for?</h1>
        {/* The fallback is the full unfiltered list, so the static HTML is already useful. */}
        <Suspense fallback={<BrowseView {...props} params="" />}>
          <Browse {...props} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
