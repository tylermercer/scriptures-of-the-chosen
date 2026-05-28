/**
 * Parses a time string (HH:MM:SS or MM:SS) into total seconds.
 */
export function parseTime(timeStr: string | null | undefined): number {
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
