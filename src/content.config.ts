import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod"
import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";
import { createRegex, extractRangeFromMatch } from 'verse-reference-regex';

function parseTime(timeStr: string | null | undefined): number {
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

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, (match) => match === ':' ? '-' : '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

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
    const allReferences = [];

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
        const startTime = parseTime(r.timeRange);
        const slugifiedPassage = slugify(r.passage);
        const id = `${season}:${episode}:${startTime}-${slugifiedPassage}`;

        const bibleRegex = createRegex();
        const match = bibleRegex.exec(r.passage);
        const range = match ? extractRangeFromMatch(match) : null;
        const book = range ? range.book : "Unknown";

        allReferences.push({
          id,
          episode: episodeId,
          passage: r.passage,
          book,
          timeRange: r.timeRange || undefined,
          type: r.type,
          notes: r.notes,
        });
      }
    }

    return allReferences;
  },
  schema: z.object({
    episode: reference('episodes'),
    passage: z.string(),
    book: z.string(),
    timeRange: z.string().optional(),
    type: z.string(),
    notes: z.string(),
  }),
});

export const collections = {
  episodes,
  seasons,
  references,
};