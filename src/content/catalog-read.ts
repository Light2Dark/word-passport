import type { Country, TrendSeries, Variety, Word } from "./schema";

export interface CatalogSnapshot {
  readonly countries: readonly Country[];
  readonly varieties: readonly Variety[];
  readonly words: readonly Word[];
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

export function catalogFromSnapshot({ countries, varieties, words }: CatalogSnapshot): WordCatalog {
  const countryById = new Map(countries.map((country) => [country.id, country]));
  const countryByIso = new Map(
    countries.flatMap((country) => country.isoCodes.map((iso) => [iso, country] as const)),
  );
  const varietyById = new Map(varieties.map((variety) => [variety.id, variety]));
  const wordsById = new Map(words.map((word) => [word.id, word]));
  const wordsByCountry = new Map<string, Word[]>();
  for (const word of words) {
    const group = wordsByCountry.get(word.countryId);
    if (group) {
      group.push(word);
    } else {
      wordsByCountry.set(word.countryId, [word]);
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
