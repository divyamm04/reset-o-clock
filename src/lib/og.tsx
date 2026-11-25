import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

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
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>ResetOClock</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Dela", data: dela, weight: 400 }] },
  );
}
