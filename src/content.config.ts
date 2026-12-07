import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod"
import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";
import { createRegex, extractRangeFromMatch } from 'verse-reference-regex';
import getReferenceId from "@utils/getReferenceId";
import getScriptureText from "@utils/getScriptureText";
import { TRANSLATIONS, TRANSLATION_IDS } from "@utils/translations";

const translations = defineCollection({
  type: 'content_layer',
  loader: async () => {
    const response = await fetch("https://bible.helloao.org/api/available_translations.json");
    if (!response.ok) {
      throw new Error(`Failed to fetch available translations: ${response.status} ${response.statusText}`);
    }
    const { translations: available } = await response.json() as {
      translations: { id: string, englishName: string, licenseUrl: string }[],
    };

    return TRANSLATIONS.map(({ id, abbreviation }) => {
      const t = available.find((a) => a.id === id);
      if (!t) throw new Error(`Translation ${id} is not available from the API`);
      return {
        id,
        name: t.englishName,
        abbreviation,
        licenseUrl: t.licenseUrl,
      };
    });
  },
  schema: z.object({
    name: z.string(),
    abbreviation: z.string(),
    licenseUrl: z.url(),
  }),
});

const verseSchema = z.object({
  number: z.number(),
  text: z.string(),
});

const seasons = defineCollection({
  type: 'content_layer',
  loader: async () => {
    const csvData = fs.readFileSync(path.resolve("data/seasons.csv"), "utf-8");
    const records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
      relax_quotes: true,
    });

    return records.map((record: any) => ({
      id: record.id,
      title: record.title,
    }));
  },
  schema: z.object({
    title: z.string(),
  }),
})

const episodes = defineCollection({
  type: 'content_layer',
  loader: async () => {
    const episodesCsv = fs.readFileSync(path.resolve("data/episodes.csv"), "utf-8");
    const episodeRecords = parse(episodesCsv, {
      columns: true,
      skip_empty_lines: true,
    });

    return episodeRecords.map((e: any) => ({
      id: `${e.season}:${e.episode}`,
      ...e,
    }));
  },
  schema: z.object({
    title: z.string(),
    description: z.string(),
    season: reference('seasons'),
    episode: z.string(),
    watchUrl: z.url(),
    // Replaces the "Watch on…" text, for episodes that can't be watched yet
    watchLinkText: z
      .string()
      .optional()
      .transform((text) => text || undefined),
    // A YouTube video ID, embedded on the episode's page (such as a trailer)
    trailerYouTubeId: z
      .string()
      .optional()
      .transform((id) => id || undefined),
  }),
});

interface RawReference {
  season?: string;
  episode?: string;
  timeRange: string;
  passage: string;
  type: string;
  notes: string;
}

const references = defineCollection({
  type: 'content_layer',
  loader: async () => {
    const refDir = path.resolve("data/references");
    const files = fs.readdirSync(refDir).filter(f => f.endsWith(".csv"));
    // Each reference's text is fetched in parallel; getScriptureText caches
    // chapters and limits concurrent requests.
    const allReferences: Promise<{ id: string } & Record<string, unknown>>[] = [];

    for (const file of files) {
      const csvData = fs.readFileSync(path.join(refDir, file), "utf-8");
      const records = parse(csvData, {
        columns: true,
        skip_empty_lines: true,
        relax_quotes: true,
      }) as RawReference[];

      // Derived from filename like s1e1.csv if missing in columns
      const matchFilename = file.match(/s(\d+)e(\d+)/i);
      const fileSeason = matchFilename ? `s${matchFilename[1]}` : null;
      const fileEpisode = matchFilename ? `e${matchFilename[2]}` : null;

      for (const r of records) {
        const season = r.season || fileSeason;
        const episode = r.episode || fileEpisode;

        if (!season || !episode) continue;

        const episodeId = `${season}:${episode}`;
        const id = getReferenceId(season, episode, r.timeRange, r.passage);

        const bibleRegex = createRegex();
        const match = bibleRegex.exec(r.passage);
        const range = match ? extractRangeFromMatch(match) : null;
        const book = range ? range.book : "Unknown";
        const chapter = range ? range.start.chapter : null;
        const verse = range ? range.start.verse : null;

        allReferences.push((async () => ({
          id,
          episode: episodeId,
          passage: r.passage,
          book,
          chapter,
          verse,
          timeRange: r.timeRange || undefined,
          type: r.type as any,
          notes: r.notes,
          text: Object.fromEntries(await Promise.all(
            TRANSLATION_IDS.map(async (t) => [t, await getScriptureText(r.passage, t)] as const)
          )),
        }))());
      }
    }

    return Promise.all(allReferences);
  },
  schema: z.object({
    episode: reference('episodes'),
    passage: z.string(),
    book: z.string(),
    chapter: z.number().nullable(),
    verse: z.number().nullable(),
    timeRange: z.string().optional(),
    type: z.enum(["context", "depicted", "quoted"]),
    notes: z.string(),
    /** The passage's verses, keyed by translation ID */
    text: z.record(z.enum(TRANSLATION_IDS), z.array(verseSchema)),
  }),
});

export const collections = {
  translations,
  episodes,
  seasons,
  references,
};