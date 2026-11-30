/**
 * Identifies a passage by its reference text, so DynamicPassage can find the
 * same passage in a fragment rendered in another translation.
 */
export default function getPassageId(passage: string): string {
    return encodeURIComponent(passage.trim());
}
