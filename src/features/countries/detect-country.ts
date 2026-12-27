import type { Country, WordCatalog } from "@/content";
import { guessIsoCodes, type LocaleSignals, readBrowserSignals } from "@/lib/geo";

/** Resolves the visitor's most likely place from locale + time zone signals. */
export function detectCountry(
  catalog: WordCatalog,
  signals: LocaleSignals = readBrowserSignals(),
): Country | undefined {
  for (const isoCode of guessIsoCodes(signals)) {
    const country = catalog.findCountryByIso(isoCode);
    if (country) {
      return country;
    }
  }
  return undefined;
}
