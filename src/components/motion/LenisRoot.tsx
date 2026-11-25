"use client";
import "lenis/dist/lenis.css";
import { ReactLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Lenis runs on GSAP's ticker so scroll position and ScrollTrigger share one frame. */
export default function LenisRoot() {
  const ref = useRef<LenisRef>(null);

  useEffect(() => {
    const tick = (time: number) => ref.current?.lenis?.raf(time * 1000);
    const sync = () => ScrollTrigger.update();
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return <ReactLenis root ref={ref} options={{ autoRaf: false, anchors: true, lerp: 0.12 }} />;
}
