"use client";
import { useState } from "react";
import { shiftDay } from "@/lib/streaks";

const WEEKS = 26;
const CELL = 15;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 34;
const TOP = 20;
const LEVELS = ["0", "1 to 2", "3 to 4", "5 to 7", "8 or more"];

const level = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : n <= 7 ? 3 : 4);
const asDate = (d: string) => new Date(`${d}T00:00:00Z`);
const pretty = (d: string) => asDate(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const month = (d: string) => asDate(d).toLocaleDateString(undefined, { month: "short", timeZone: "UTC" });
const games = (n: number) => `${n} ${n === 1 ? "game" : "games"}`;

/** Sequential scale: one hue, darker or lighter by count, with its own steps per theme. */
export function Heatmap({ log, today }: { log: Record<string, string[]>; today: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const monday = shiftDay(today, -((asDate(today).getUTCDay() + 6) % 7));
  const start = shiftDay(monday, -7 * (WEEKS - 1));
  const count = (d: string) => log[d]?.length ?? 0;
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => shiftDay(start, i)).filter((d) => d <= today);
  const active = days.filter((d) => count(d) > 0).reverse();
  const shown = picked ?? today;

  return (
    <figure className="heat">
      <div className="heat-scroll">
        <svg viewBox={`0 0 ${LEFT + WEEKS * STEP} ${TOP + 7 * STEP}`} role="img" aria-label={`Games finished per day over ${WEEKS} weeks. ${active.length} active days. A table follows.`} onPointerLeave={() => setPicked(null)}>
          {Array.from({ length: WEEKS }, (_, w) => {
            const first = shiftDay(start, w * 7);
            return w === 0 || month(first) !== month(shiftDay(first, -7)) ? (
              <text key={first} x={LEFT + w * STEP} y={12} className="heat-text">
                {month(first)}
              </text>
            ) : null;
          })}
          {["Mon", "Wed", "Fri"].map((d, i) => (
            <text key={d} x={0} y={TOP + i * 2 * STEP + 12} className="heat-text">
              {d}
            </text>
          ))}
          {days.map((d, i) => (
            <g key={d} onPointerEnter={() => setPicked(d)} onPointerDown={() => setPicked(d)}>
              <rect x={LEFT + Math.floor(i / 7) * STEP - GAP / 2} y={TOP + (i % 7) * STEP - GAP / 2} width={STEP} height={STEP} fill="transparent" />
              <rect x={LEFT + Math.floor(i / 7) * STEP} y={TOP + (i % 7) * STEP} width={CELL} height={CELL} rx="4" className={`heat-${level(count(d))}`} data-picked={picked === d} />
            </g>
          ))}
        </svg>
      </div>
      <figcaption>
        <span className="heat-read">
          {pretty(shown)}: <strong>{games(count(shown))}</strong>
        </span>
        <span className="heat-legend">
          {LEVELS.map((label, i) => (
            <span key={label}>
              <svg viewBox="0 0 15 15" aria-hidden="true">
                <rect width="15" height="15" rx="4" className={`heat-${i}`} />
              </svg>
              {label}
            </span>
          ))}
        </span>
      </figcaption>
      <details>
        <summary>Show as a table</summary>
        {active.length === 0 ? (
          <p>No games marked done in this period.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Games</th>
              </tr>
            </thead>
            <tbody>
              {active.map((d) => (
                <tr key={d}>
                  <td>{pretty(d)}</td>
                  <td className="tabular">{count(d)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </details>
    </figure>
  );
}
