import { createCatalog } from "./catalog";
import { COUNTRIES } from "./countries";
import { loadWordFiles } from "./load-words";
import rawPronunciations from "./pronunciations.json";
import rawTrends from "./trends.json";
import { VARIETIES } from "./varieties";

export const catalog = createCatalog({
  countries: COUNTRIES,
  varieties: VARIETIES,
  wordFiles: loadWordFiles(),
  trends: rawTrends,
  pronunciations: rawPronunciations,
});

export type { WordCatalog } from "./catalog-read";
export type {
  AccentPronunciation,
  Country,
  DictionaryId,
  EntryPronunciation,
  TrendPoint,
  TrendSeries,
  Variety,
  Word,
  WordEntry,
  WordSource,
  WordStatus,
} from "./schema";
