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
          Your lineup, the games you mark done, scores, likes, ratings and theme are saved in your own browser. If you
          don&apos;t sign in, they are not sent to us. There are no ads or tracking scripts.
        </p>
        <h2>If you sign in</h2>
        <p>
          Signing in with Google lets us keep the same lineup, done games, scores, likes and ratings on every device you
          use. From Google we keep your name, email address, profile picture link and an account ID. We don&apos;t keep
          Google&apos;s access tokens, and we don&apos;t store your IP address or browser with your session.
        </p>
        <p>
          This data is stored in a Postgres database run by Neon, in Singapore, and the site is served by Vercel. A
          sign-in cookie keeps you signed in for up to 60 days. Signing out clears your data from that browser.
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
          , or clear this site&apos;s data in your browser. If you signed in, &ldquo;Delete my account&rdquo; on the{" "}
          <Link href="/account" className="inline-link">
            Account
          </Link>{" "}
          page removes your account and everything saved with it from our database straight away.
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
