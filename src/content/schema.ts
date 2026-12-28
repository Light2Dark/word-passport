import { z } from "zod";

export const UPDATE_IDS = ["2026-01", "2026-03", "2026-06", "2026-09", "2026-12"] as const;
export const updateIdSchema = z.enum(UPDATE_IDS);
export type UpdateId = z.infer<typeof updateIdSchema>;

export const wordStatusSchema = z.enum(["new-entry", "new-sense", "revised"]);
export type WordStatus = z.infer<typeof wordStatusSchema>;

export const dictionaryIdSchema = z.enum(["oed", "merriam-webster", "macquarie"]);
export type DictionaryId = z.infer<typeof dictionaryIdSchema>;

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const hexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/i);

export const varietySchema = z.object({
  id: slugSchema,
  label: z.string().min(1),
  accent: hexColorSchema,
  accentSoft: hexColorSchema,
  release: z.object({
    label: z.string().min(1),
    url: z.url(),
  }),
});
export type Variety = z.infer<typeof varietySchema>;

export const countrySchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  varietyId: slugSchema,
  /** Lowercase ISO 3166-1 alpha-2 codes used for location detection. Empty for nations without an ISO country code (e.g. Wales). */
  isoCodes: z.array(z.string().regex(/^[a-z]{2}$/)),
  /** flagcdn.com codes, e.g. "nz", "gb-wls". */
  flagCodes: z.array(z.string().regex(/^[a-z-]{2,}$/)).min(1),
  flagEmoji: z.string().min(1),
});
export type Country = z.infer<typeof countrySchema>;

export const wordSourceSchema = z.object({
  dictionary: dictionaryIdSchema,
  url: z.url(),
  /** Short sense label when one spelling is folded into a single card (e.g. "verb"). */
  label: z.string().min(1).optional(),
});
export type WordSource = z.infer<typeof wordSourceSchema>;

export const wordEntrySchema = z.object({
  id: slugSchema,
  word: z.string().min(1),
  partOfSpeech: z.string().min(1),
  addedIn: updateIdSchema,
  status: wordStatusSchema,
  gloss: z.string().min(1),
  backstory: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  source: wordSourceSchema,
  /** Further OED entries for the same spelling (e.g. the verb form of a noun entry). */
  additionalSources: z.array(wordSourceSchema).min(1).optional(),
  /** English Wiktionary entry used for pageview trends. Selected during editorial review. */
  wiktionaryTitle: z.string().min(1).optional(),
  /** English Wikipedia article used as a fallback when Wiktionary has no usable series. */
  wikipediaTitle: z.string().min(1).optional(),
});
export type WordEntry = z.infer<typeof wordEntrySchema>;

export const wordsFileSchema = z.array(wordEntrySchema).min(1);

export const trendPointSchema = z.strictObject({
  month: z.number().int().min(1).max(12),
  views: z.number().int().nonnegative(),
});
export type TrendPoint = z.infer<typeof trendPointSchema>;

export const pageviewSourceSchema = z.enum(["wiktionary-pageviews", "wikipedia-pageviews"]);
export type PageviewSource = z.infer<typeof pageviewSourceSchema>;

export const trendSeriesSchema = z.strictObject({
  source: pageviewSourceSchema,
  title: z.string().min(1),
  year: z.literal(2026),
  points: z
    .array(trendPointSchema)
    .min(2)
    .refine(
      (points) =>
        points.slice(1).every((point, index) => point.month - (points[index]?.month ?? 0) === 1),
      "Trend months must be consecutive and in ascending order",
    ),
  fetchedAt: z.iso.date(),
});
export type TrendSeries = z.infer<typeof trendSeriesSchema>;

export const trendsFileSchema = z.record(slugSchema, trendSeriesSchema);
export type TrendsFile = z.infer<typeof trendsFileSchema>;

export const accentPronunciationSchema = z.object({
  /** OED accent label, e.g. "British English", "U.S. English", "Bermudian English". */
  accent: z.string().min(1),
  ipa: z.string().min(1),
  respelling: z.string().min(1).optional(),
  /** OED's hosted audio file; may be absent for some regional variants. */
  audioUrl: z.url().optional(),
});
export type AccentPronunciation = z.infer<typeof accentPronunciationSchema>;

export const entryPronunciationSchema = z.object({
  /** Headword named on the OED factsheet; guards against pulling a parent word's pronunciation. */
  headword: z.string().min(1),
  accents: z.array(accentPronunciationSchema).min(1),
});
export type EntryPronunciation = z.infer<typeof entryPronunciationSchema>;

/** Pronunciations keyed by OED entry key, e.g. "hamma_n". */
export const pronunciationsFileSchema = z.record(z.string(), entryPronunciationSchema);
export type PronunciationsFile = z.infer<typeof pronunciationsFileSchema>;

/** A word entry joined with its country, trend and pronunciation data by the catalog. */
export interface Word extends WordEntry {
  readonly countryId: string;
  readonly trend: TrendSeries | null;
  readonly pronunciation: EntryPronunciation | null;
}
