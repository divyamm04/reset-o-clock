"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

const LenisRoot = dynamic(() => import("./LenisRoot"), { ssr: false });

/** Loads after the page is idle: scrolling works natively until then. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(id);
  }, []);

  return ready && !reduced ? <LenisRoot /> : null;
}
