import { z } from "zod";

import { catalogFromSnapshot, type CatalogSnapshot, type WordCatalog } from "./catalog-read.ts";
import { oedEntryKey } from "./oed-entry.ts";
import {
  type Country,
  countrySchema,
  pronunciationsFileSchema,
  trendsFileSchema,
  type Variety,
  varietySchema,
  type Word,
  type WordEntry,
  wordsFileSchema,
} from "./schema.ts";

export interface WordFileInput {
  readonly countryId: string;
  readonly entries: unknown;
}

export interface CatalogInput {
  readonly countries: unknown;
  readonly varieties: unknown;
  readonly wordFiles: readonly WordFileInput[];
  readonly trends: unknown;
  readonly pronunciations: unknown;
}

export function createCatalog(input: CatalogInput): WordCatalog {
  return catalogFromSnapshot(validateCatalog(input));
}

export function validateCatalog(input: CatalogInput): CatalogSnapshot {
  const countries = z.array(countrySchema).parse(input.countries);
  const varieties = z.array(varietySchema).parse(input.varieties);
  const trends = trendsFileSchema.parse(input.trends);
  const pronunciations = pronunciationsFileSchema.parse(input.pronunciations);

  const varietyById = new Map<string, Variety>();
  for (const variety of varieties) {
    if (varietyById.has(variety.id)) {
      throw new Error(`Duplicate variety id "${variety.id}"`);
    }
    varietyById.set(variety.id, variety);
  }

  const countryById = new Map<string, Country>();
  const countryByIso = new Map<string, Country>();
  for (const country of countries) {
    if (countryById.has(country.id)) {
      throw new Error(`Duplicate country id "${country.id}"`);
    }
    if (!varietyById.has(country.varietyId)) {
      throw new Error(`Country "${country.id}" references unknown variety "${country.varietyId}"`);
    }
    countryById.set(country.id, country);

    for (const isoCode of country.isoCodes) {
      if (countryByIso.has(isoCode)) {
        throw new Error(`ISO code "${isoCode}" is mapped to more than one country`);
      }
      countryByIso.set(isoCode, country);
    }
  }

  const wordsById = new Map<string, Word>();
  const seenCountryFiles = new Set<string>();
  const entryKeys = new Set<string>();

  for (const file of input.wordFiles) {
    if (!countryById.has(file.countryId)) {
      throw new Error(`Word file "${file.countryId}" has no matching country`);
    }
    if (seenCountryFiles.has(file.countryId)) {
      throw new Error(`More than one word file for "${file.countryId}"`);
    }
    seenCountryFiles.add(file.countryId);

    const entries: WordEntry[] = wordsFileSchema.parse(file.entries);
    for (const entry of entries) {
      if (wordsById.has(entry.id)) {
        throw new Error(`Duplicate word id "${entry.id}"`);
      }
      const entryKey = oedEntryKey(entry.source.url);
      for (const source of [entry.source, ...(entry.additionalSources ?? [])]) {
        const key = oedEntryKey(source.url);
        if (key) {
          entryKeys.add(key);
        }
      }
      const word: Word = {
        ...entry,
        countryId: file.countryId,
        trend: trends[entry.id] ?? null,
        pronunciation: entryKey ? (pronunciations[entryKey] ?? null) : null,
      };
      wordsById.set(entry.id, word);
    }
  }

  for (const [wordId, series] of Object.entries(trends)) {
    const word = wordsById.get(wordId);
    if (!word) {
      throw new Error(`Trend data references unknown word "${wordId}"`);
    }
    const title =
      series.source === "wiktionary-pageviews" ? word.wiktionaryTitle : word.wikipediaTitle;
    if (series.title !== title) {
      throw new Error(`Trend data references an unmapped ${series.source} title for "${wordId}"`);
    }
  }

  for (const entryKey of Object.keys(pronunciations)) {
    if (!entryKeys.has(entryKey)) {
      throw new Error(`Pronunciation data references unknown OED entry "${entryKey}"`);
    }
  }

  return { countries, varieties, words: [...wordsById.values()] };
}
