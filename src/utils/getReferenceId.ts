import slugify from "./slugify";

function parseTime(timeStr: string | null | undefined): number {
  if (!timeStr) return 0;
  const firstPart = timeStr.split("-")[0] || "";
  const parts = firstPart.split(":").map(Number);
  if (parts.length === 2) {
    return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
  } else if (parts.length === 3) {
    return (
      (parts[0] ?? 0) * 3600 +
      (parts[1] ?? 0) * 60 +
      (parts[2] ?? 0)
    );
  }
  return 0;
}

/**
 * Generates a consistent ID for a reference.
 */
export default function getReferenceId(season: string, episode: string, timeRange: string | undefined, passage: string): string {
  const startTime = parseTime(timeRange);
  const slugifiedPassage = slugify(passage);
  return `${season}:${episode}:${startTime}-${slugifiedPassage}`;
}
