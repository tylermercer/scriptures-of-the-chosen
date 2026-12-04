import { getCollection, type CollectionEntry } from 'astro:content';
import slugify from '@utils/slugify';
import standardizeScripture from '@utils/standardizeScripture';
import summarizeReferences from '@utils/summarizeReferences';
import * as aboutPage from '../../../content/_one-offs/about.md';
import * as landingPage from '../../../content/_one-offs/landing-page.md';

/** A page that gets its own Open Graph image, with the text to put on it. */
export interface OgImagePage {
  /** The page's path, such as `/` or `/s1/e1/`. */
  pathname: string;
  title: string;
  description: string;
}

let pages: Promise<OgImagePage[]> | undefined;

/**
 * The pages with their own Open Graph image. `[...page].png.ts` renders an image for each, and
 * `Base.astro` links it from the page; other pages use the home page's. Paths match the routes in
 * src/pages, with the trailing slash the built pages have.
 */
export function ogImagePages(): Promise<OgImagePage[]> {
  pages ??= loadPages();
  return pages;
}

/** "12 references including John 3:16 and Psalm 23", as the site's pages summarize them. */
function summarize(references: CollectionEntry<'references'>[]): string {
  return summarizeReferences(references.map((r) => standardizeScripture(r.data.passage)));
}

async function loadPages(): Promise<OgImagePage[]> {
  const [seasons, episodes, references] = await Promise.all([
    getCollection('seasons'),
    getCollection('episodes'),
    getCollection('references'),
  ]);

  const seasonPages = seasons.map((season) => ({
    pathname: `/${season.id}/`,
    title: season.data.title,
    description: summarize(references.filter((r) => r.data.episode.id.startsWith(`${season.id}:`))),
  }));

  const episodePages = episodes.map((episode) => ({
    pathname: `/${episode.data.season.id}/${episode.data.episode}/`,
    title: episode.data.title,
    description: episode.data.description,
  }));

  // The by-book pages, for references to a known book (as the routes in src/pages/by-book/ list them).
  const known = references.filter((r) => r.data.book !== 'Unknown');
  const books = [...new Set(known.map((r) => r.data.book))];
  const bookPages = books.map((book) => ({
    pathname: `/by-book/${slugify(book)}/`,
    title: book,
    description: summarize(known.filter((r) => r.data.book === book)),
  }));
  const chapterKeys = new Map<string, { book: string; chapter: number }>();
  for (const r of known) {
    if (r.data.chapter !== null) {
      chapterKeys.set(`${r.data.book}/${r.data.chapter}`, { book: r.data.book, chapter: r.data.chapter });
    }
  }
  const chapterPages = [...chapterKeys.values()].map(({ book, chapter }) => ({
    pathname: `/by-book/${slugify(book)}/${chapter}/`,
    title: `${book} ${chapter}`,
    description: summarize(known.filter((r) => r.data.book === book && r.data.chapter === chapter)),
  }));

  return [
    { pathname: '/', title: landingPage.frontmatter.title, description: landingPage.frontmatter.description },
    { pathname: '/about/', title: aboutPage.frontmatter.title, description: aboutPage.frontmatter.description },
    { pathname: '/by-book/', title: 'By Book', description: 'The books of the Bible referenced in The Chosen' },
    ...seasonPages,
    ...episodePages,
    ...bookPages,
    ...chapterPages,
  ];
}
