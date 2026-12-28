import { z } from "zod";

import rawReview from "../../data/trends/google-trends-2026.json";
import type { WordEntry } from "../../src/content/schema";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const queryFields = {
  query: z.string().min(1),
  url: z.url(),
};
const querySchema = z.discriminatedUnion("status", [
  z.strictObject({ ...queryFields, status: z.literal("insufficient-data") }),
  z.strictObject({
    ...queryFields,
    status: z.literal("series"),
    points: z
      .array(
        z.strictObject({
          weekOf: z.iso.date(),
          score: z.union([z.number().int().min(0).max(100), z.literal("<1")]),
        }),
      )
      .min(2),
  }),
]);
const reviewSchema = z.strictObject({
  source: z.literal("google-trends"),
  checkedAt: z.iso.date(),
  startDate: z.iso.date().startsWith("2026-"),
  endDate: z.iso.date().startsWith("2026-"),
  geo: z.literal("worldwide"),
  category: z.literal("all"),
  searchType: z.literal("web"),
  resolution: z.literal("weekly"),
  words: z.record(
    z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    z.strictObject({
      decision: z.enum(["insufficient-data", "ambiguous", "sparse"]),
      note: z.string().min(1),
      queries: z.tuple([querySchema], querySchema),
    }),
  ),
});

export function validateGoogleTrendsReview(entries: readonly Pick<WordEntry, "id" | "word">[]) {
  const review = reviewSchema.parse(rawReview);
  const words = new Map(entries.map(({ id, word }) => [id, word]));
  const start = Date.parse(review.startDate);
  const end = Date.parse(review.endDate);
  if (start > end || review.endDate >= review.checkedAt) {
    throw new Error("Invalid Google Trends review date range");
  }
  for (const [id, { decision, queries }] of Object.entries(review.words)) {
    const word = words.get(id);
    if (!word || queries[0].query !== `"${word}"`) {
      throw new Error(`Google Trends review has an invalid headword query for "${id}"`);
    }
    if (
      (decision === "insufficient-data") !==
      queries.every(({ status }) => status === "insufficient-data")
    ) {
      throw new Error(`Google Trends review decision does not match the results for "${id}"`);
    }
    for (const result of queries) {
      const url = new URL(result.url);
      const expectedDate = `${review.startDate} ${review.endDate}`;
      if (
        url.origin !== "https://trends.google.com" ||
        url.pathname !== "/trends/explore" ||
        url.searchParams.size !== 2 ||
        url.searchParams.get("q") !== result.query ||
        url.searchParams.get("date") !== expectedDate
      ) {
        throw new Error(`Google Trends review has an invalid source URL for "${id}"`);
      }
      if (result.status === "series") {
        const [first] = result.points;
        const last = result.points.at(-1);
        if (
          !first ||
          !last ||
          Date.parse(first.weekOf) > start ||
          Date.parse(last.weekOf) + WEEK_MS <= end
        ) {
          throw new Error(`Google Trends review has incomplete weekly coverage for "${id}"`);
        }
        let previous: number | undefined;
        for (const { weekOf } of result.points) {
          const week = Date.parse(weekOf);
          if (
            week + WEEK_MS <= start ||
            week > end ||
            (previous !== undefined && week - previous !== WEEK_MS)
          ) {
            throw new Error(`Google Trends review has an invalid weekly bucket for "${id}"`);
          }
          previous = week;
        }
      }
    }
  }
  return review;
}
