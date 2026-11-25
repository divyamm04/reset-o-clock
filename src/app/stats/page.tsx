import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StatsView } from "@/components/stats/StatsView";
import { browseGames } from "@/lib/games";

export const metadata: Metadata = {
  title: "My stats | ResetOClock",
  description: "Your daily puzzle streaks and activity.",
  robots: { index: false },
};

export default function StatsPage() {
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>My stats</h1>
        <StatsView games={browseGames} />
      </main>
      <SiteFooter />
    </>
  );
}
