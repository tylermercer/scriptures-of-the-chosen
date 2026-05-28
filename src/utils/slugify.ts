/**
 * Converts a string to a URL-friendly slug.
 * Matches the logic in src/content.config.ts
 */
export default function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, (match) => match === ':' ? '-' : '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
