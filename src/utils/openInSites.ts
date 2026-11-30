/**
 * External sites a passage can be opened in. This module is used on the
 * client, so keep it free of server-only imports.
 */
import { DEFAULT_TRANSLATION, type TranslationId } from "./translations";

export interface PassageRange {
    book: string;
    startChapter: number;
    startVerse: number | null;
    endChapter: number;
    endVerse: number | null;
}

export interface OpenInLink {
    url: string;
    /** The abbreviation of the version the link opens */
    version: string;
}

export interface OpenInSite {
    id: string;
    name: string;
    getLink: (range: PassageRange, translation: TranslationId) => OpenInLink;
}

/** Picks the site's version for the translation, falling back to the default. */
function pickVersion<T>(versions: Partial<Record<TranslationId, T>>, translation: TranslationId): T {
    return versions[translation] ?? versions[DEFAULT_TRANSLATION]!;
}

/** e.g. "John 3:16-18", "Matthew 5-7" */
export function formatRange(r: PassageRange): string {
    const start = `${r.startChapter}${r.startVerse != null ? `:${r.startVerse}` : ""}`;
    if (r.endChapter !== r.startChapter) {
        return `${r.book} ${start}-${r.endChapter}${r.endVerse != null ? `:${r.endVerse}` : ""}`;
    }
    if (r.endVerse != null && r.endVerse !== r.startVerse) {
        return `${r.book} ${start}-${r.endVerse}`;
    }
    return `${r.book} ${start}`;
}

// USFM book codes, used by YouVersion
const USFM_CODES: Record<string, string> = {
    "Genesis": "GEN", "Exodus": "EXO", "Leviticus": "LEV", "Numbers": "NUM", "Deuteronomy": "DEU",
    "Joshua": "JOS", "Judges": "JDG", "Ruth": "RUT", "1 Samuel": "1SA", "2 Samuel": "2SA",
    "1 Kings": "1KI", "2 Kings": "2KI", "1 Chronicles": "1CH", "2 Chronicles": "2CH", "Ezra": "EZR",
    "Nehemiah": "NEH", "Esther": "EST", "Job": "JOB", "Psalms": "PSA", "Proverbs": "PRO",
    "Ecclesiastes": "ECC", "Song of Solomon": "SNG", "Isaiah": "ISA", "Jeremiah": "JER",
    "Lamentations": "LAM", "Ezekiel": "EZK", "Daniel": "DAN", "Hosea": "HOS", "Joel": "JOL",
    "Amos": "AMO", "Obadiah": "OBA", "Jonah": "JON", "Micah": "MIC", "Nahum": "NAM",
    "Habakkuk": "HAB", "Zephaniah": "ZEP", "Haggai": "HAG", "Zechariah": "ZEC", "Malachi": "MAL",
    "Matthew": "MAT", "Mark": "MRK", "Luke": "LUK", "John": "JHN", "Acts": "ACT",
    "Romans": "ROM", "1 Corinthians": "1CO", "2 Corinthians": "2CO", "Galatians": "GAL",
    "Ephesians": "EPH", "Philippians": "PHP", "Colossians": "COL", "1 Thessalonians": "1TH",
    "2 Thessalonians": "2TH", "1 Timothy": "1TI", "2 Timothy": "2TI", "Titus": "TIT",
    "Philemon": "PHM", "Hebrews": "HEB", "James": "JAS", "1 Peter": "1PE", "2 Peter": "2PE",
    "1 John": "1JN", "2 John": "2JN", "3 John": "3JN", "Jude": "JUD", "Revelation": "REV",
};

export const OPEN_IN_SITES: OpenInSite[] = [
    {
        id: "biblegateway",
        name: "Bible Gateway",
        getLink: (range, translation) => {
            // Bible Gateway doesn't have the BSB
            const version = pickVersion({ eng_kjv: "KJV", ENGWEBP: "WEB" }, translation);
            const search = encodeURIComponent(formatRange(range));
            return {
                url: `https://www.biblegateway.com/passage/?search=${search}&version=${version}`,
                version,
            };
        },
    },
    {
        id: "biblehub",
        name: "Bible Hub",
        getLink: (range, translation) => {
            const version = pickVersion({ eng_kjv: "KJV", BSB: "BSB", ENGWEBP: "WEB" }, translation);
            const book = range.book === "Song of Solomon"
                ? "songs"
                : range.book.toLowerCase().replace(/ /g, "_");
            return {
                url: `https://biblehub.com/${version.toLowerCase()}/${book}/${range.startChapter}.htm`,
                version,
            };
        },
    },
    {
        id: "youversion",
        name: "YouVersion",
        getLink: (range, translation) => {
            const { id, version, code } = pickVersion({
                eng_kjv: { id: 1, version: "KJV", code: "KJV" },
                BSB: { id: 3034, version: "BSB", code: "BSB" },
                ENGWEBP: { id: 206, version: "WEB", code: "WEBUS" },
            }, translation);
            const book = USFM_CODES[range.book] ?? range.book;
            // YouVersion links to one chapter, optionally narrowed to verses
            let reference = `${book}.${range.startChapter}`;
            if (range.startVerse != null) {
                reference += `.${range.startVerse}`;
                if (range.endChapter === range.startChapter && range.endVerse != null && range.endVerse !== range.startVerse) {
                    reference += `-${range.endVerse}`;
                }
            }
            return {
                url: `https://www.bible.com/bible/${id}/${reference}.${code}`,
                version,
            };
        },
    },
];
