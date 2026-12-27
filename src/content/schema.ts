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
  /** Wikipedia article used for pageview trends. Set by the trends pipeline, never guessed. */
  wikipediaTitle: z.string().min(1).optional(),
});
export type WordEntry = z.infer<typeof wordEntrySchema>;

export const wordsFileSchema = z.array(wordEntrySchema).min(1);

export const trendPointSchema = z.object({
  month: z.number().int().min(1).max(12),
  views: z.number().int().nonnegative(),
});
export type TrendPoint = z.infer<typeof trendPointSchema>;

export const trendSeriesSchema = z.object({
  source: z.literal("wikipedia-pageviews"),
  title: z.string().min(1),
  year: z.number().int(),
  points: z.array(trendPointSchema).min(2),
  fetchedAt: z.string().min(1),
});
export type TrendSeries = z.infer<typeof trendSeriesSchema>;

export const trendsFileSchema = z.record(z.string(), trendSeriesSchema);
export type TrendsFile = z.infer<typeof trendsFileSchema>;

/** A word entry joined with its country and trend data by the catalog. */
export interface Word extends WordEntry {
  readonly countryId: string;
  readonly trend: TrendSeries | null;
}
