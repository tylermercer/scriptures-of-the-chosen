import {
    createRegex,
    extractRangeFromMatch,
} from 'verse-reference-regex'

const regex = createRegex();

// Splits "1 John 3:16" into "1 John" and "3:16": an optional leading book
// number, then everything up to the first chapter number.
const bookAndRest = /^\s*((?:[1-3]\s*)?[^\d]+?)\s*(\d.*)$/;

/**
 * Normalizes how a reference is written, e.g. "ps 23 : 1–3" becomes
 * "Psalm 23:1-3". The book name is made canonical; the chapters and verses are
 * kept as written (including compound references like "Exodus 13:21, 14:21-22"),
 * with consistent dashes and spacing.
 *
 * A single psalm is "Psalm"; a range of psalms is "Psalms". Text that isn't
 * recognized as a reference is returned trimmed but otherwise unchanged.
 */
export default function standardizeScripture(passage: string): string {
    const parts = passage.match(bookAndRest);
    if (!parts) return passage.trim();

    const rest = parts[2]!
        .replace(/[‐-―]/g, '-')
        .replace(/\s*([:-])\s*/g, '$1')
        .replace(/\s*([,;])\s*/g, '$1 ')
        .replace(/\s+/g, ' ')
        .trim();

    const match = regex.exec(`${parts[1]} ${rest}`);
    if (!match || match.index !== 0) return passage.trim();
    const range = extractRangeFromMatch(match);
    if (!range.book) return passage.trim();

    const spansChapters =
        (range.end.chapter !== null && range.end.chapter !== range.start.chapter) ||
        rest.includes(';');
    const book = range.book === 'Psalms' && !spansChapters ? 'Psalm' : range.book;

    return `${book} ${rest}`;
}
