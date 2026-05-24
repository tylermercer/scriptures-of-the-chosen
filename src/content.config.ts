import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod"
import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";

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

    const allEpisodes = [];

    for (const e of episodeRecords) {
      const refFilePath = path.resolve(`data/references/${e.season}${e.episode}.csv`);
      let references = [];
      if (fs.existsSync(refFilePath)) {
        const refCsv = fs.readFileSync(refFilePath, "utf-8");
        references = parse(refCsv, {
          columns: true,
          skip_empty_lines: true,
          relax_quotes: true,
        });
      }

      allEpisodes.push({
        id: `${e.season}:${e.episode}`,
        ...e,
        references: references.map((r: any) => ({
          timeRange: r.timeRange || undefined,
          notes: r.notes,
          passage: r.passage,
          type: r.type,
        }))
      });
    }

    return allEpisodes;
  },
  schema: z.object({
    title: z.string(),
    description: z.string(),
    season: reference('seasons'),
    episode: z.string(),
    watchUrl: z.url(),
    references: z.array(z.object({
      timeRange: z.string().optional(),
      notes: z.string(),
      passage: z.string(),
      type: z.string(),
    }))
  }),
});

export const collections = {
  episodes,
  seasons,
};