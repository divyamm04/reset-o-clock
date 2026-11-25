import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>That page isn&apos;t in the pile.</h1>
        <p className="page-lede">The game may have been removed, or the link has a typo.</p>
        <Link href="/browse" className="btn">
          Browse the games
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
