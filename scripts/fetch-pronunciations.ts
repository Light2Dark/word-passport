import { existsSync } from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { oedEntryKey } from "../src/content/oed-entry";
import {
  type EntryPronunciation,
  entryPronunciationSchema,
  pronunciationsFileSchema,
} from "../src/content/schema";
import { readEditorialFiles } from "./lib/editorial";
import { fetchCachedText } from "./lib/fetch-cache";
import { parseOedPronunciation } from "./lib/parse-oed-pronunciation";
import { PATHS } from "./lib/paths";
import { writeAtomically } from "./lib/write-atomically";

const OED_ENTRY_BASE = "https://www.oed.com/dictionary/";
const REQUEST_GAP_MS = 300;

function normalizeWord(value: string): string {
  return value.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ").trim();
}

async function main(): Promise<void> {
  const refresh = new Set(process.argv.slice(2)).has("--refresh");
  const targets = new Map<string, { readonly word: string }>();

  for (const file of readEditorialFiles()) {
    for (const entry of file.entries) {
      for (const source of [entry.source, ...(entry.additionalSources ?? [])]) {
        if (source.dictionary !== "oed") {
          continue;
        }
        const key = oedEntryKey(source.url);
        if (key && !targets.has(key)) {
          targets.set(key, { word: entry.word });
        }
      }
    }
  }

  const pronunciations: Record<string, EntryPronunciation> = {};
  const skipped: { readonly key: string; readonly word: string; readonly reason: string }[] = [];
  let fetched = 0;
  let cached = 0;

  for (const [key, { word }] of targets) {
    const cachePath = path.join(PATHS.rawCache, "oed-entries", `${key}.html`);
    const wasCached = !refresh && existsSync(cachePath);
    const html = await fetchCachedText(`${OED_ENTRY_BASE}${key}?tl=true`, cachePath, refresh);
    if (wasCached) {
      cached += 1;
    } else {
      fetched += 1;
      await setTimeout(REQUEST_GAP_MS);
    }

    const parsed = parseOedPronunciation(html);
    if (parsed.accents.length === 0) {
      skipped.push({ key, word, reason: "no pronunciation block on the entry page" });
      continue;
    }
    if (!parsed.headingWord || normalizeWord(parsed.headingWord) !== normalizeWord(word)) {
      skipped.push({
        key,
        word,
        reason: `entry factsheet is for "${parsed.headingWord ?? "?"}"`,
      });
      continue;
    }
    pronunciations[key] = entryPronunciationSchema.parse({
      headword: parsed.headingWord,
      accents: parsed.accents,
    });
  }

  await writeAtomically(
    PATHS.pronunciations,
    `${JSON.stringify(pronunciationsFileSchema.parse(pronunciations), null, 2)}\n`,
  );

  console.log(
    `Wrote ${String(Object.keys(pronunciations).length)} pronunciations to ${path.relative(PATHS.root, PATHS.pronunciations)} (${String(cached)} cached, ${String(fetched)} fetched, ${String(skipped.length)} skipped).`,
  );
  for (const item of skipped) {
    console.log(`  skip ${item.key} (${item.word}): ${item.reason}`);
  }
}

await main();
