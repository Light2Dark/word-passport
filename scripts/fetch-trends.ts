import { setTimeout } from "node:timers/promises";

import { z } from "zod";

import { type PageviewSource, type TrendSeries, trendsFileSchema } from "../src/content/schema";
import { readEditorialFiles } from "./lib/editorial";
import { PATHS } from "./lib/paths";
import { writeAtomically } from "./lib/write-atomically";

const YEAR = 2026;
const now = new Date();
const lastMonth =
  now.getUTCFullYear() > YEAR ? 12 : now.getUTCFullYear() === YEAR ? now.getUTCMonth() : 0;
const userAgent =
  process.env.WORD_PASSPORT_USER_AGENT ?? "WordPassport/0.1 (editorial pageview charts)";
const responseSchema = z.object({
  items: z.array(
    z.object({
      project: z.string(),
      article: z.string(),
      access: z.literal("all-access"),
      agent: z.literal("user"),
      granularity: z.literal("monthly"),
      timestamp: z.string().regex(/^\d{6}0100$/),
      views: z.number().int().nonnegative(),
    }),
  ),
});

const projects = {
  "wiktionary-pageviews": "en.wiktionary",
  "wikipedia-pageviews": "en.wikipedia",
} satisfies Record<PageviewSource, string>;

async function fetchSeries(source: PageviewSource, title: string): Promise<TrendSeries | null> {
  const article = title.replaceAll(" ", "_");
  const endMonth = String(lastMonth).padStart(2, "0");
  const endDay = new Date(Date.UTC(YEAR, lastMonth, 0)).getUTCDate();
  const end = `${endMonth}${String(endDay).padStart(2, "0")}`;
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${projects[source]}/all-access/user/${encodeURIComponent(article)}/monthly/${String(YEAR)}010100/${String(YEAR)}${end}00`;
  const request = () =>
    fetch(url, { headers: { "user-agent": userAgent }, signal: AbortSignal.timeout(20_000) });
  let response = await request();
  if (response.status === 429 || response.status >= 500) {
    await response.body?.cancel();
    const seconds = Number(response.headers.get("retry-after"));
    if (seconds > 60) {
      throw new Error(`Wikimedia requested a wait of ${String(seconds)} seconds. Run again later.`);
    }
    await setTimeout(Math.max(2, seconds || 0) * 1000);
    response = await request();
  }
  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  if (!response.ok) {
    throw new Error(`Wikimedia returned HTTP ${String(response.status)} for ${title}`);
  }

  const { items } = responseSchema.parse(await response.json());
  const points = items
    .map(({ project, article: responseArticle, timestamp, views }) => {
      if (project !== projects[source] || responseArticle !== article) {
        throw new Error(`Wikimedia returned a different article for ${projects[source]}/${title}`);
      }
      const month = Number(timestamp.slice(4, 6));
      if (!timestamp.startsWith(String(YEAR)) || month < 1 || month > lastMonth) {
        throw new Error(`Unexpected Wikimedia timestamp ${timestamp} for ${title}`);
      }
      return { month, views };
    })
    .sort((left, right) => left.month - right.month);
  if (
    points.length < 2 ||
    points.some((point, index) => index > 0 && point.month !== (points[index - 1]?.month ?? 0) + 1)
  ) {
    return null;
  }

  return {
    source,
    title,
    year: YEAR,
    points,
    fetchedAt: now.toISOString().slice(0, 10),
  };
}

const bySourceAndTitle = new Map<string, TrendSeries | null>();

async function getSeries(source: PageviewSource, title: string | undefined) {
  if (!title || lastMonth < 2) {
    return null;
  }
  const key = `${source}:${title}`;
  if (!bySourceAndTitle.has(key)) {
    console.log(`Fetching ${projects[source]} pageviews for ${title}`);
    bySourceAndTitle.set(key, await fetchSeries(source, title));
    await setTimeout(500);
  }
  return bySourceAndTitle.get(key) ?? null;
}

const trends: Record<string, TrendSeries> = {};
for (const { entries } of readEditorialFiles()) {
  for (const { id, wiktionaryTitle, wikipediaTitle } of entries) {
    const series =
      (await getSeries("wiktionary-pageviews", wiktionaryTitle)) ??
      (await getSeries("wikipedia-pageviews", wikipediaTitle));
    if (series) {
      trends[id] = series;
    }
  }
}

await writeAtomically(PATHS.trends, `${JSON.stringify(trendsFileSchema.parse(trends), null, 2)}\n`);
console.log(`Wrote ${String(Object.keys(trends).length)} Wikimedia pageview series.`);
