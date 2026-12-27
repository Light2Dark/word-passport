import { z } from "zod";

import {
  type Country,
  countrySchema,
  type TrendSeries,
  trendSeriesSchema,
  trendsFileSchema,
  type Variety,
  varietySchema,
  type Word,
  type WordEntry,
  wordsFileSchema,
} from "./schema";

export interface WordFileInput {
  readonly countryId: string;
  readonly entries: unknown;
}

export interface CatalogInput {
  readonly countries: unknown;
  readonly varieties: unknown;
  readonly wordFiles: readonly WordFileInput[];
  readonly trends: unknown;
}

export interface WordCatalog {
  readonly countries: readonly Country[];
  readonly varieties: readonly Variety[];
  getCountry(countryId: string): Country | undefined;
  findCountryByIso(isoCode: string): Country | undefined;
  getVariety(varietyId: string): Variety | undefined;
  getVarietyForCountry(countryId: string): Variety | undefined;
  getWord(wordId: string): Word | undefined;
  listWords(countryId: string): readonly Word[];
  getTrend(wordId: string): TrendSeries | null;
}

/**
 * Validates raw content files and builds the read model the app consumes.
 * Throws on any dangling reference or duplicate id so bad content fails the build,
 * not the visitor's browser.
 */
export function createCatalog(input: CatalogInput): WordCatalog {
  const countries = z.array(countrySchema).parse(input.countries);
  const varieties = z.array(varietySchema).parse(input.varieties);
  const trends = trendsFileSchema.parse(input.trends);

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
  const wordsByCountry = new Map<string, Word[]>();
  const seenCountryFiles = new Set<string>();

  for (const file of input.wordFiles) {
    if (!countryById.has(file.countryId)) {
      throw new Error(`Word file "${file.countryId}" has no matching country`);
    }
    if (seenCountryFiles.has(file.countryId)) {
      throw new Error(`More than one word file for "${file.countryId}"`);
    }
    seenCountryFiles.add(file.countryId);

    const entries: WordEntry[] = wordsFileSchema.parse(file.entries);
    const words: Word[] = [];
    for (const entry of entries) {
      if (wordsById.has(entry.id)) {
        throw new Error(`Duplicate word id "${entry.id}"`);
      }
      const word: Word = { ...entry, countryId: file.countryId, trend: trends[entry.id] ?? null };
      wordsById.set(entry.id, word);
      words.push(word);
    }
    wordsByCountry.set(file.countryId, words);
  }

  for (const [wordId, series] of Object.entries(trends)) {
    trendSeriesSchema.parse(series);
    if (!wordsById.has(wordId)) {
      throw new Error(`Trend data references unknown word "${wordId}"`);
    }
  }

  return {
    countries,
    varieties,
    getCountry: (countryId) => countryById.get(countryId),
    findCountryByIso: (isoCode) => countryByIso.get(isoCode.toLowerCase()),
    getVariety: (varietyId) => varietyById.get(varietyId),
    getVarietyForCountry: (countryId) => {
      const country = countryById.get(countryId);
      return country ? varietyById.get(country.varietyId) : undefined;
    },
    getWord: (wordId) => wordsById.get(wordId),
    listWords: (countryId) => wordsByCountry.get(countryId) ?? [],
    getTrend: (wordId) => wordsById.get(wordId)?.trend ?? null,
  };
}
