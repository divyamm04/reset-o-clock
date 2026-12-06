"use client";
import { useEffect } from "react";
import { checkSession } from "@/lib/sync";

/** Starts syncing if this browser is signed in. Renders nothing. */
export function SyncRoot() {
  useEffect(() => {
    void checkSession();
  }, []);
  return null;
}
