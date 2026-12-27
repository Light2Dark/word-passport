import { createCatalog } from "./catalog";
import { COUNTRIES } from "./countries";
import { loadWordFiles } from "./load-words";
import rawTrends from "./trends.json";
import { VARIETIES } from "./varieties";

export const catalog = createCatalog({
  countries: COUNTRIES,
  varieties: VARIETIES,
  wordFiles: loadWordFiles(),
  trends: rawTrends,
});

export type { WordCatalog } from "./catalog";
export type {
  Country,
  DictionaryId,
  TrendPoint,
  TrendSeries,
  Variety,
  Word,
  WordEntry,
  WordSource,
  WordStatus,
} from "./schema";
