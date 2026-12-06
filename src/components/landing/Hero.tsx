"use client";
import { useRef } from "react";
import { Greeting } from "@/components/account/Greeting";
import { HeroActions } from "@/components/account/HeroActions";
import { CoverArt, type CoverGame } from "@/components/covers/CoverArt";
import { VantaFog } from "@/components/motion/VantaFog";
import { gsap, useGSAP } from "@/lib/gsap";
import { ResetDial } from "./ResetDial";

interface HeroProps {
  wall: CoverGame[];
  lineup: string[];
}

export function Hero({ wall, lineup }: HeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const el = root.current;
        if (!el) return;
        el.dataset.motion = "on";
        const q = gsap.utils.selector(el);
        const tiles = q(".tile") as HTMLElement[];
        const slots = q(".slot") as HTMLElement[];
        const picked = lineup.flatMap((slug) => tiles.filter((t) => t.dataset.slug === slug));
        const rest = tiles.filter((t) => !picked.includes(t));
        const hand = el.querySelector<SVGGElement>(".dial-hand");

        const centre = (n: HTMLElement): [number, number] => [
          n.offsetLeft + n.offsetWidth / 2 + (n.parentElement?.offsetLeft ?? 0),
          n.offsetTop + n.offsetHeight / 2 + (n.parentElement?.offsetTop ?? 0),
        ];
        const delta = (i: number, axis: 0 | 1) => {
          const t = picked[i];
          const s = slots[i];
          return t && s ? centre(s)[axis] - centre(t)[axis] : 0;
        };
        const ratio = (i: number) => (slots[i]?.offsetWidth ?? 1) / (picked[i]?.offsetWidth ?? 1);

        // The intro moves the inner element, so it never competes with the scroll timeline on .tile.
        gsap.from(q(".flip"), { z: 420, rotationX: 34, duration: 1.1, ease: "power3.out", stagger: { each: 0.035, from: "random" } });

        // Explicit values: reading the CSS matrix back leaves a small residual tilt.
        gsap.set(".wall", { rotationX: 20, rotationY: 0, rotationZ: -9, skewX: 0, scale: 1.12 });

        // Time-based, not scrubbed: a wheel notch can't leave cards stuck half turned.
        const turnover = gsap.timeline({ paused: true }).to(
          picked.map((t) => t.querySelector(".card")),
          { rotationY: 180, duration: 0.6, stagger: 0.07, ease: "power3.inOut" },
        );

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        });

        tl.to(".wall", { rotationX: 0, rotationZ: 0, scale: 1, duration: 1.4 }, 0.2)
          .to(".beat-1", { autoAlpha: 0, yPercent: -12, duration: 0.6 }, 0.2)
          .to(
            rest,
            {
              x: (i: number) => (i % 2 ? 1 : -1) * (260 + (i % 5) * 90),
              y: (i: number) => ((i % 3) - 1) * 420,
              rotation: (i: number) => ((i % 7) - 3) * 18,
              opacity: 0,
              duration: 1.1,
              stagger: 0.03,
            },
            0.3,
          )
          .to(
            picked,
            { x: (i: number) => delta(i, 0), y: (i: number) => delta(i, 1), scale: ratio, duration: 1.4, stagger: 0.08 },
            0.5,
          )
          .fromTo(".beat-2", { autoAlpha: 0, yPercent: 12 }, { autoAlpha: 1, yPercent: 0, duration: 0.6 }, 1)
          .fromTo(slots, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.1)
          .to(".beat-2", { autoAlpha: 0, yPercent: -12, duration: 0.45 }, 2.3)
          .fromTo(".beat-3", { autoAlpha: 0, yPercent: 12 }, { autoAlpha: 1, yPercent: 0, duration: 0.5 }, 2.6)
          .fromTo(
            hand,
            { rotation: 0, svgOrigin: "120 120" },
            { rotation: () => 360 - Number(hand?.dataset.angle ?? 0), svgOrigin: "120 120", duration: 1.1, ease: "power1.inOut" },
            2.6,
          )
          .addLabel("midnight", 3.5)
          .to({}, { duration: 1.6 }, 3.7);

        let turned = false;
        tl.eventCallback("onUpdate", () => {
          const past = tl.time() >= (tl.labels.midnight ?? Infinity);
          if (past === turned) return;
          turned = past;
          if (past) turnover.play();
          else turnover.reverse();
        });

        return () => {
          delete el.dataset.motion;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero-pin">
      <VantaFog />
      <div className="hero-stage">
        <div className="beat beat-1">
          <Greeting />
          <h1 id="hero-title">
            Every daily puzzle. <em>Before it resets.</em>
          </h1>
          <p>
            Word games, map games, logic grids and more. Build the lineup you play each day and see what is left before
            the clock runs out.
          </p>
          <HeroActions />
        </div>

        <div className="hero-region" aria-hidden="true">
          <div className="slots">
            {lineup.map((slug) => (
              <span key={slug} className="slot" />
            ))}
          </div>
          <div className="wall">
            {wall.map((game) => (
              <div key={game.slug} className="tile" data-slug={game.slug}>
                <div className="flip">
                  <div className="card">
                    <div className="face front">
                      <CoverArt game={game} scope="wall" />
                    </div>
                    {lineup.includes(game.slug) && (
                      <div className="face back">
                        <span>New</span>
                        <small>{game.name}</small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hero-beats">
        <div className="beat beat-2">
          <h2>Keep the ones you love.</h2>
          <p>Pull your favourites out of the pile. Your lineup is one short list you can clear over breakfast.</p>
        </div>
        <div className="beat beat-3">
          <h2>Know when they turn over.</h2>
          <p>Games reset on their own schedules. One dial keeps track.</p>
          <ResetDial />
        </div>
      </div>
      </div>
    </section>
  );
}
