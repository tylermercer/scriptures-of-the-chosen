import type { FlueContext } from '@flue/runtime';
import { local } from '@flue/runtime/node';
import * as v from 'valibot';
import fs from 'node:fs/promises';
import path from 'node:path';

// Minimal reimplementation of scripture lookup to avoid import complexity in agent
async function getBibleText(passage: string) {
    try {
        const { createRegex, extractRangeFromMatch } = await import('verse-reference-regex');
        const regex = createRegex();
        const range = extractRangeFromMatch(regex.exec(passage));

        const getChapterRange = (start: number, end: number) =>
            (new Array(end - start + 1)).fill(0).map((_, i) => i + start);

        const results = await Promise.all(getChapterRange(range.start.chapter, range.end.chapter).map(async (chapter: number) => {
            const response = await fetch(`https://bible.helloao.org/api/eng_kjv/${range.book}/${chapter}.json`).then(r => r.json());
            const verses = response.chapter.content
                .filter((c: any) => c.type === 'verse')
                .map((v: any) => ({
                    number: v.number,
                    text: v.content
                        .filter((text: any) => typeof text === 'string' || typeof text.text === 'string')
                        .map((text: any) => typeof text === 'string' ? text : text.text)
                        .join(' ')
                }));

            return verses.slice(
                chapter === range.start.chapter && range.start.verse != null ? range.start.verse - 1 : 0,
                chapter === range.end.chapter && range.end.verse != null ? range.end.verse : verses.length,
            );
        }));

        return results.flat().map((v: any) => `${v.number} ${v.text}`).join(' ');
    } catch (e) {
        return "Error looking up scripture: " + passage;
    }
}

export default async function ({ init, payload }: FlueContext) {
  const combo = String(payload.id); // e.g. "101"
  const seasonId = `s${combo.charAt(0)}`;
  const episodeId = combo.substring(1);
  const vttPath = path.join(process.cwd(), 'episode-transcripts', `episode-${combo}.vtt`);

  if (!(await fs.access(vttPath).then(() => true).catch(() => false))) {
    throw new Error(`VTT file not found: ${vttPath}`);
  }

  const content = await fs.readFile(vttPath, 'utf-8');
  const lines = content.split('\n');

  const harness = await init({
    sandbox: local(),
    model: 'google/gemini-2.0-flash',
    tools: [
        {
            name: 'get_bible_text',
            description: 'Get the text of a bible passage (KJV) to verify it matches the transcript context.',
            parameters: v.object({
                passage: v.string(),
            }),
            execute: async ({ passage }) => {
                return await getBibleText(passage);
            }
        }
    ]
  });

  const session = await harness.session();

  const chunkSize = 50;
  const overlap = 6;
  let allReferences: any[] = [];

  for (let i = 0; i < lines.length; i += (chunkSize - overlap)) {
    const chunk = lines.slice(i, i + chunkSize).join('\n');
    if (chunk.trim() === '') continue;

    const { data } = await session.prompt(
      `Analyze the following transcript chunk from The Chosen Season ${seasonId.substring(1)}, Episode ${episodeId}.
Identify any bible scriptures referenced. For each reference, provide:
1. The exact passage reference (e.g., "John 3:16").
2. The timestamp range from the VTT (e.g., "00:00:06.000 --> 00:00:10.000").
3. The type: "depicted" (the scene shows the event/words happening) or "quoted" (a character speaks the words).
4. A brief note about the reference.

Use the get_bible_text tool if you need to verify the exact wording of a passage to see if it matches the transcript.

Transcript chunk:
${chunk}`,
      {
        result: v.object({
          references: v.array(
            v.object({
              passage: v.string(),
              timeRange: v.string(),
              type: v.picklist(['depicted', 'quoted']),
              notes: v.string(),
            })
          ),
        }),
      }
    );

    allReferences.push(...data.references);
  }

  // Deduplicate and Sort
  // (In a real scenario, we might have overlap duplicates)
  const uniqueRefs = allReferences.filter((ref, index, self) =>
    index === self.findIndex((t) => (
      t.passage === ref.passage && t.timeRange === ref.timeRange
    ))
  );

  // Convert to CSV
  const headers = ['season', 'episode', 'timeRange', 'passage', 'type', 'notes'];
  const csvContent = [
    headers.join(','),
    ...uniqueRefs.map(ref => [
      seasonId,
      episodeId,
      `"${ref.timeRange}"`,
      `"${ref.passage}"`,
      ref.type,
      `"${ref.notes.replace(/"/g, '""')}"`
    ].join(','))
  ].join('\n');

  const outputPath = path.join(process.cwd(), 'data', `references-${combo}.csv`);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, csvContent);

  return {
    message: `Processed ${combo}. Found ${uniqueRefs.length} references.`,
    outputPath
  };
}
