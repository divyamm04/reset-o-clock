"use client";
import Link from "next/link";
import { useRef } from "react";
import { CoverArt, type CoverGame } from "@/components/covers/CoverArt";
import { categoryLabel, categorySlug } from "@/lib/categories";
import { gsap, useGSAP } from "@/lib/gsap";

export interface CategoryTile {
  name: string;
  count: number;
  color: string;
  sample: CoverGame;
}

export function CategoryWall({ tiles }: { tiles: CategoryTile[] }) {
  const root = useRef<HTMLUListElement>(null);

  // Transform only: tiles stay visible if this never runs.
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".cat-inner", {
          y: 70,
          rotation: (i: number) => (i % 2 ? 4 : -4),
          duration: 0.7,
          ease: "back.out(1.5)",
          stagger: { each: 0.05, from: "start" },
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="cat-wall">
      {tiles.map((t) => (
        <li key={t.name} className="cover-host">
          <Link prefetch={false} href={`/category/${categorySlug(t.name)}`} className="cat-inner" style={{ background: t.color }}>
            <span className="cat-art">
              <CoverArt game={t.sample} scope="cat" />
            </span>
            <span className="cat-name">{categoryLabel(t.name)}</span>
            <span className="cat-count">
              {t.count} {t.count === 1 ? "game" : "games"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
