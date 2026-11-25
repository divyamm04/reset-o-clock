"use client";
import { useEffect, useRef } from "react";
import type { VantaEffect } from "vanta/dist/vanta.fog.min";
import { useReducedMotion } from "@/lib/useReducedMotion";

const palettes = {
  dark: { highlightColor: 0x1d5560, midtoneColor: 0x12343c, lowlightColor: 0x0a2026, baseColor: 0x0c1a1d },
  light: { highlightColor: 0xfff7e4, midtoneColor: 0xf3e3bd, lowlightColor: 0xe9d7ad, baseColor: 0xf6efdd },
};

const theme = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function canRun() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.hardwareConcurrency <= 4 || nav.connection?.saveData) return false;
  if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) return false;
  return Boolean(document.createElement("canvas").getContext("webgl"));
}

export function VantaFog() {
  const el = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = el.current;
    if (!node || reduced || !canRun()) return;
    let effect: VantaEffect | null = null;
    let cancelled = false;
    let onScreen = true;

    const start = async () => {
      const [THREE, { default: FOG }] = await Promise.all([import("three"), import("vanta/dist/vanta.fog.min")]);
      if (cancelled || effect || !onScreen || document.hidden) return;
      effect = FOG({
        el: node,
        THREE,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        blurFactor: 0.7,
        speed: 0.6,
        zoom: 0.6,
        scale: 4,
        ...palettes[theme()],
      });
    };
    const stop = () => {
      effect?.destroy();
      effect = null;
    };
    const update = () => {
      if (onScreen && !document.hidden) void start().catch(stop);
      else stop();
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      update();
    });
    const themeWatch = new MutationObserver(() => {
      stop();
      update();
    });
    const timer = window.setTimeout(() => {
      io.observe(node);
      themeWatch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      document.addEventListener("visibilitychange", update);
    }, 1800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      io.disconnect();
      themeWatch.disconnect();
      stop();
    };
  }, [reduced]);

  return <div ref={el} className="hero-backdrop" aria-hidden="true" />;
}
