import { catalog, type Word } from "@/content";

export interface SurpriseOptions {
  /** Words from this place are skipped so the surprise comes from somewhere new. */
  readonly excludeCountryId?: string;
}

export function pickSurpriseWord(
  options: SurpriseOptions = {},
  random: () => number = Math.random,
): Word | undefined {
  const all = catalog.countries.flatMap((country) => catalog.listWords(country.id));
  const fresh = options.excludeCountryId
    ? all.filter((word) => word.countryId !== options.excludeCountryId)
    : all;
  const pool = fresh.length > 0 ? fresh : all;
  if (pool.length === 0) {
    return undefined;
  }
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
}
