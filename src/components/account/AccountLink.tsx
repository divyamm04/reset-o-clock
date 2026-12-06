"use client";
import Link from "next/link";
import { useAccount } from "@/lib/sync";

/** Same size in every state, so the header never shifts when the session check finishes. */
export function AccountLink() {
  const { phase, user } = useAccount();
  const signedIn = phase === "signedIn";
  const initial = user?.name.trim().charAt(0).toUpperCase() || user?.email.charAt(0).toUpperCase();
  return (
    <Link href="/account" prefetch={false} className="account-link" data-state={phase} aria-label={signedIn ? `Account${user ? `: ${user.name}` : ""}` : "Sign in"} title={signedIn ? "Account" : "Sign in to sync"}>
      {signedIn && initial ? (
        <span aria-hidden="true">{initial}</span>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </Link>
  );
}
