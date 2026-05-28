import slugify from "./slugify";
import { parseTime } from "./parseTime";

/**
 * Generates a consistent ID for a reference.
 */
export default function getReferenceId(season: string, episode: string, timeRange: string | undefined, passage: string): string {
  const startTime = parseTime(timeRange);
  const slugifiedPassage = slugify(passage);
  return `${season}:${episode}:${startTime}-${slugifiedPassage}`;
}
