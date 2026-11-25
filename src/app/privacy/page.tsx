import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy | ResetOClock",
  description: "What ResetOClock stores, where it lives and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const email = process.env.NEXT_PUBLIC_REPORT_EMAIL;
  return (
    <>
      <SiteHeader />
      <main className="browse prose">
        <h1>Privacy</h1>
        <h2>What we store</h2>
        <p>
          Your lineup, the games you mark done, scores, likes, ratings and theme are saved in your own browser. They are
          not sent to us. There are no accounts, ads or tracking scripts.
        </p>
        <h2>Pasted results</h2>
        <p>When you paste a result, we read the score in your browser and keep only that score. The text is discarded.</p>
        <h2>Hosting</h2>
        <p>
          Our hosting provider handles ordinary request information, such as IP addresses, to deliver pages and protect the
          site.
        </p>
        <h2>Links to games</h2>
        <p>Games open on their own sites, which have their own privacy policies. We do not embed them.</p>
        <h2>Deleting your data</h2>
        <p>
          Use &ldquo;Delete everything&rdquo; on{" "}
          <Link href="/stats" className="inline-link">
            My stats
          </Link>
          , or clear this site&apos;s data in your browser.
        </p>
        {email && (
          <>
            <h2>Contact</h2>
            <p>
              Questions, or a game you want removed:{" "}
              <a href={`mailto:${email}`} className="inline-link">
                {email}
              </a>
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
