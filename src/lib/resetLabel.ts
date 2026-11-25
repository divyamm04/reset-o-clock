import type { ResetRule } from "./puzzleDay";

const zones: Record<string, string> = { "America/New_York": "Eastern", "America/Los_Angeles": "Pacific" };

function clock(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  if (m === 0 && h === 0) return "midnight";
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

export function resetLabel(r: ResetRule): string {
  if (r.cadence === "unlimited" || r.cadence === "irregular") return "Play whenever you like.";
  if (r.cadence === "weekly" && !r.daysOfWeek?.length) return "New puzzle each week. We haven't confirmed which day.";
  if (r.type === "user_local_midnight") return "Resets at midnight where you are.";
  if (r.type === "fixed_utc") return `Resets at ${clock(r.time ?? "00:00")} UTC.`;
  if (r.type === "fixed_tz") return `Resets at ${clock(r.time ?? "00:00")} ${zones[r.timezone ?? ""] ?? r.timezone} time.`;
  return r.cadence === "unknown"
    ? "We haven't confirmed this game's schedule, so this counts to your midnight."
    : "We haven't confirmed the exact time, so this counts to your midnight.";
}
