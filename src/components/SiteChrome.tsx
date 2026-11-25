import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" prefetch={false} className="wordmark">
        ResetOClock
      </Link>
      <nav aria-label="Main">
        <Link href="/browse" className="nav-link">
          Browse
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>ResetOClock is an independent directory. Every game belongs to its makers, and every link goes to their site.</p>
    </footer>
  );
}
