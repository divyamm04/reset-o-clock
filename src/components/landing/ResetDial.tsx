"use client";
import { useEffect, useState } from "react";

function untilMidnight(now: Date) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const s = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

const ticks = Array.from({ length: 24 }, (_, i) => i);

export function ResetDial() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const angle = now ? ((now.getHours() * 60 + now.getMinutes()) / 1440) * 360 : 250;

  return (
    <div className="dial">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle cx="120" cy="120" r="112" className="dial-face" />
        {ticks.map((i) => (
          <line key={i} x1="120" y1="18" x2="120" y2={i % 6 === 0 ? 36 : 27} className="dial-tick" transform={`rotate(${i * 15} 120 120)`} />
        ))}
        <path d="M106 0h28l-14 20z" className="dial-accent" />
        <g transform={`rotate(${angle} 120 120)`}>
          <g className="dial-hand" data-angle={angle}>
            <path d="M115 132V48l5-10 5 10v84z" className="dial-accent" />
          </g>
        </g>
        <circle cx="120" cy="120" r="11" className="dial-pin" />
      </svg>
      <p className="dial-read">
        <span className="tabular">{now ? untilMidnight(now) : "--:--:--"}</span>
        <span>until midnight where you are</span>
      </p>
    </div>
  );
}
