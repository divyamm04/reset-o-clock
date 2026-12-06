import Link from "next/link";
import { AccountLink } from "./account/AccountLink";
import { LineupNavCount } from "./game/LineupButton";
import { LogoMark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" prefetch={false} className="wordmark">
        <LogoMark className="wordmark-mark" />
        ResetOClock
      </Link>
      <nav aria-label="Main">
        <Link href="/browse" className="nav-link">
          Browse
        </Link>
        <Link href="/lineup" prefetch={false} className="nav-link">
          <span className="nav-long">My lineup</span>
          <span className="nav-short">Lineup</span>
          <LineupNavCount />
        </Link>
        <ThemeToggle />
        <AccountLink />
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Footer">
        <Link href="/browse" prefetch={false}>Browse</Link>
        <Link href="/lineup" prefetch={false}>My lineup</Link>
        <Link href="/stats" prefetch={false}>My stats</Link>
        <Link href="/account" prefetch={false}>Account</Link>
        <Link href="/privacy" prefetch={false}>Privacy</Link>
      </nav>
      <p>ResetOClock is an independent directory. Every game belongs to its makers, and every link goes to their site.</p>
    </footer>
  );
}
