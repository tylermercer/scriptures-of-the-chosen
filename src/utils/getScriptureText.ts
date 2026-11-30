import {
	createRegex,
	extractRangeFromMatch,
} from 'verse-reference-regex'
import { DEFAULT_TRANSLATION } from './translations';

export interface Verse {
    number: number,
    text: string,
}

const API_BASE = 'https://bible.helloao.org/api';
const MAX_CONCURRENT_REQUESTS = 8;

const regex = createRegex();

const getChapterRange = (start: number, end: number) =>
    (new Array(end - start + 1))
        .fill(0)
        .map((_, i) => i + start);

// Limit concurrent requests so building every reference in every
// translation doesn't flood the API.
let activeRequests = 0;
const queue: (() => void)[] = [];

async function limited<T>(task: () => Promise<T>): Promise<T> {
    if (activeRequests >= MAX_CONCURRENT_REQUESTS) {
        await new Promise<void>((resolve) => queue.push(resolve));
    }
    activeRequests++;
    try {
        return await task();
    } finally {
        activeRequests--;
        queue.shift()?.();
    }
}

// Many references share a chapter, so fetch each chapter only once per build.
const chapterCache = new Map<string, Promise<Verse[]>>();

function fetchChapter(translation: string, book: string, chapter: number): Promise<Verse[]> {
    const bookId = book.replace(/ /g, '_');
    const url = `${API_BASE}/${translation}/${bookId}/${chapter}.json`;

    let verses = chapterCache.get(url);
    if (!verses) {
        verses = limited(async () => {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
            }
            const json: any = await response.json();
            return json
                .chapter
                .content
                .filter((c: any) => c.type === 'verse')
                .map((v: any) => ({
                    number: v.number,
                    text: v.content
                        .filter((text: any) => typeof text === 'string' || typeof text.text === 'string')
                        .map((text: { text: string } | string) => typeof text === 'string' ? text : text.text)
                        .join(' ')
                })) as Verse[];
        });
        // Don't cache failures, so a later call can retry.
        verses.catch(() => chapterCache.delete(url));
        chapterCache.set(url, verses);
    }
    return verses;
}

const fetchVerses = async (translation: string, data: ReturnType<typeof extractRangeFromMatch>): Promise<Verse[]> => {
    if (!data || !data.book) return [];
    const book = data.book;
    return (await Promise.all(getChapterRange(data.start.chapter, data.end.chapter).map(async (chapter: number): Promise<Verse[]> => {
        const verses = await fetchChapter(translation, book, chapter);

        return verses.slice(
            chapter === data.start.chapter && data.start.verse != null ? data.start.verse - 1 : 0,
            chapter === data.end.chapter && data.end.verse != null ? data.end.verse : verses.length,
        );
    }))).flat();
};

/**
 *
 * @param passage The reference to retrieve, in [Full Book Name] [Chapter]:[Verse | Verse-Range]
 * @param translation The bible.helloao.org translation ID to retrieve the text in
 */
export default async function getScriptureText(passage: string, translation: string = DEFAULT_TRANSLATION): Promise<Verse[]> {
    const range = extractRangeFromMatch(regex.exec(passage))

    return fetchVerses(translation, range);
}
