"use client";
import { useAccount } from "@/lib/sync";

/** One line above the hero headline. It always takes the same space, so the swap can't shift the layout. */
export function Greeting() {
  const { phase, user } = useAccount();
  const signedIn = phase === "signedIn" && user;
  return (
    <p className="greeting" data-ready={phase !== "unknown"}>
      {signedIn ? (
        <>
          Welcome back, <strong>{user.name}</strong>
        </>
      ) : (
        "A directory of daily web puzzles"
      )}
    </p>
  );
}
