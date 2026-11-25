import type { Metadata } from "next";
import { LineupView } from "@/components/lineup/LineupView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { browseGames, STARTERS } from "@/lib/games";

export const metadata: Metadata = {
  title: "My lineup | ResetOClock",
  description: "Your daily puzzle games, what is left today, and when each one resets.",
  robots: { index: false },
};

export default function LineupPage() {
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>Today&apos;s lineup</h1>
        <LineupView games={browseGames} starters={STARTERS} />
      </main>
      <SiteFooter />
    </>
  );
}
