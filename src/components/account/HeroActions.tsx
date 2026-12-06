"use client";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/lib/sync";
import { GoogleButton } from "./GoogleButton";

/**
 * The hero's buttons. Signed out: browse as a guest or sign in, side by side.
 * Both states use the same row and a two-line note, so the swap after the session check can't shift the page.
 */
export function HeroActions() {
  const { phase } = useAccount();
  const [error, setError] = useState("");
  const signedIn = phase === "signedIn";
  return (
    <div className="hero-actions" data-ready={phase !== "unknown"}>
      <div className="hero-buttons">
        <Link className="btn" href="/browse">
          Browse the games
        </Link>
        {signedIn ? (
          <Link className="btn btn-quiet" href="/lineup">
            Open my lineup
          </Link>
        ) : (
          <GoogleButton onError={setError} />
        )}
      </div>
      <p className="hero-note" role="status">
        {error ||
          (signedIn
            ? "Your lineup and streaks save to your account as you go."
            : "No account needed. Sign in only if you want your lineup on every device.")}
      </p>
    </div>
  );
}
