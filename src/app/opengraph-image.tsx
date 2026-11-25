import { ogImage, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "ResetOClock: every daily puzzle, before it resets";

export default function Image() {
  return ogImage({ title: "Every daily puzzle. Before it resets.", line: "Word, map, logic, music and film games in one lineup.", tag: "Daily puzzle directory", bg: "#ffc83d" });
}
