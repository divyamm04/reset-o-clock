import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK } from "@/components/Logo";

export const OG_SIZE = { width: 1200, height: 630 };

const ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0c1a1d"/><path d="${MARK.arc}" fill="none" stroke="#ff6a3d" stroke-width="3.4" stroke-linecap="round"/><path d="${MARK.head}" fill="#ff6a3d" stroke="#ff6a3d" stroke-width="1" stroke-linejoin="round"/><path d="${MARK.hands}" fill="none" stroke="#f6efdd" stroke-width="2.8" stroke-linecap="round"/></svg>`,
)}`;

export async function ogImage({ title, line, tag, bg }: { title: string; line: string; tag: string; bg: string }) {
  const dela = await readFile(join(process.cwd(), "src/fonts/DelaGothicOne-ascii.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: bg, color: "#0c1a1d", fontFamily: "Dela" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>{tag}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: title.length > 14 ? 76 : 108, fontFamily: "Dela", lineHeight: 1.15 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 24, maxWidth: 1000, lineHeight: 1.4 }}>{line}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not a page */}
          <img src={ICON} width={64} height={64} alt="" />
          ResetOClock
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Dela", data: dela, weight: 400 }] },
  );
}
