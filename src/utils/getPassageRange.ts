import { createRegex, extractRangeFromMatch } from "verse-reference-regex";
import type { PassageRange } from "./openInSites";

const regex = createRegex();

/** Parses a reference like "John 3:16-18". Server-side only. */
export default function getPassageRange(passage: string): PassageRange | null {
    const match = regex.exec(passage);
    if (!match) return null;
    const range = extractRangeFromMatch(match);
    if (!range.book) return null;
    return {
        book: range.book,
        startChapter: range.start.chapter,
        startVerse: range.start.verse,
        endChapter: range.end.chapter ?? range.start.chapter,
        endVerse: range.end.verse,
    };
}
