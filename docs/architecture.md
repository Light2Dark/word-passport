# Architecture

Word Passport is a static site. Every page is built from committed content. The only runtime network
requests are flag images, pronunciation audio, fonts and the Cloudflare Web Analytics beacon. Fonts
are self-hosted via Fontsource; flags come from flagcdn.com with an emoji fallback; pronunciation
clips stream from OED audio URLs; Web Analytics is a cookieless pageview and Web Vitals beacon
injected by Cloudflare Pages at deploy time, including on client-side route changes.

## Layers

```text
┌─────────────────────────────────────────────────────────────────────┐
│ pages/ + app/            routes, layout, error boundary             │
├─────────────────────────────────────────────────────────────────────┤
│ features/                countries · words · trends · surprise       │
│   country picker, hero, cards, sparkline, word page                 │
├─────────────────────────────────────────────────────────────────────┤
│ components/ui            Button styles, Container, Flag             │
├─────────────────────────────────────────────────────────────────────┤
│ content/                 schema (Zod) → catalog (read model)        │
│   countries · varieties · words/*.json · trends/pronunciations     │
├─────────────────────────────────────────────────────────────────────┤
│ lib/                     cn, CSS vars, geo guessing                 │
└─────────────────────────────────────────────────────────────────────┘
```

Dependencies point downwards only. `features/*` may import from `content`, `components` and
`lib`; `content` never imports UI; `lib` stays framework-agnostic where it can.

## Routes

| Path            | Component      | Notes                                                            |
| --------------- | -------------- | ---------------------------------------------------------------- |
| `/`             | `HomePage`     | Detects a place from the browser; falls back to New Zealand      |
| `/c/:countryId` | `CountryPage`  | Canonical, shareable place page; unknown ids render the 404 page |
| `/w/:wordId`    | `WordPage`     | Canonical word spotlight page; currently rendered standalone     |
| `*`             | `NotFoundPage` | Friendly 404                                                     |

Router state is the source of truth. Full-page visits to `/w/:wordId` show the spotlight panel as
a page; a later iteration will render it as a dialog over the country grid when navigated from
inside the app, while keeping the same canonical URL.

## Data model

```ts
Country  { id, name, isoCodes[], flagCodes[], flagEmoji, varietyId }
Variety  { id, label, accent, accentSoft, release: { label, url } }
WordSource { dictionary, url, label? }
WordEntry{ id, word, partOfSpeech, addedIn, status, gloss, backstory, tags[],
           source: WordSource, additionalSources?: WordSource[],
           wiktionaryTitle?, wikipediaTitle? }
EntryPronunciation { headword, accents[{ accent, ipa, respelling?, audioUrl? }] }
Word     = WordEntry & { countryId, trend: TrendSeries | null, pronunciation: EntryPronunciation | null }
TrendSeries { source: "wiktionary-pageviews" | "wikipedia-pageviews", title, year, points[{ month, views }], fetchedAt }
```

`createCatalog()` in [`src/content/catalog.ts`](../src/content/catalog.ts) validates raw inputs
and throws on:

- duplicate country, variety or word ids
- a country pointing at a missing variety
- an ISO code mapped to two places
- a word file with no country, or two files for one country
- trend data for an unknown word or one that names a title other than the word’s mapping for that source
- pronunciation data for an unknown OED entry

Development and tests validate the catalog at module load. The production build validates the
same source files and embeds a snapshot that the browser indexes.

### Why places and varieties are separate

The nine words from the Caribbean update are largely Trinidadian; East African English spans
Kenya, Tanzania and Uganda; "Malaysia & Singapore" is one OED variety. Modelling `Country` as the
thing visitors pick and `Variety` as what the OED calls it keeps labels honest without making
visitors pick a linguistics term. `Country.isoCodes` powers location detection: any covered
country code resolves to its place (e.g. `ke`, `tz`, `ug` → East Africa).

Wales and Scotland have empty `isoCodes` because browser locale detection only reports `GB`; the
browser guess returns nothing for them, which is honest. An edge header could later map
constituent regions if the host provides it.

## Content lifecycle

```text
OED releases ──► ingest candidates ──► editorial overlay ──► trend/pronunciation enrichment ──► catalog
                scripts/ingest-oed.ts  src/content/words   scripts/fetch-*.ts              src/content/index.ts
```

1. **Candidates** (`npm run content:ingest`) caches OED release pages in `data/raw/`.
   It joins the World English lists to each release’s official New Word Entries list using the
   dictionary-entry URLs. This filters the roundups to entries OED lists there and preserves the
   regional groupings. The U.S. selection uses explicit usage labels in the main new-entry lists
   where those labels are visible. The output is `data/candidates/oed-2026.json`.
2. **Editorial** lives in `src/content/words/*.json`. Each entry gets an original gloss and
   backstory, a direct source link, and an English Wiktionary entry title when there is a match.
   `npm run content:review` generates one sheet from the editorial files.
3. **Trends** (`npm run content:trends`) queries the Wikimedia Analytics API for human-classified
   views of the mapped Wiktionary entry, falling back to the mapped Wikipedia article when the
   entry has no usable series. It reads completed months in 2026 and writes the results to
   `src/content/trends.json`. The chart names its source and the page whose views it shows.
   `data/trends/google-trends-2026.json` records the exact queries, weekly scores and editorial
   decisions from the manual review. The scores use Google’s relative 0–100 scale.
4. **Pronunciations** (`npm run content:pronunciations`) caches OED entry pages under
   `data/raw/oed-entries/`, reads the factsheet pronunciation block and writes
   `src/content/pronunciations.json` keyed by OED entry key. The factsheet headword must match the
   editorial word, so subentries such as "to cut someone's tail" never inherit their parent
   entry's pronunciation; entries whose OED page has no pronunciation block are left out.
5. **Validation** runs in `npm run check` and `npm run build`. The catalog tests also cover
   editorial parity with the OED candidates and the shipped pronunciation coverage.

### Extension points

- **Another dictionary** — add an ingestor under `scripts/` that emits candidates, extend
  `dictionaryIdSchema` in `schema.ts`, add a label to `src/features/words/links.ts`, and write
  entries with the new `source.dictionary`.
- **Another trend signal** — extend the trend schema with the source’s measurement and time resolution. `TrendChart` maps series points to the
  numeric values `Sparkline` expects.
- **A geo source** — `detectCountry(catalog, signals)` takes `{ languages, timeZone }`. An edge
  header can supply the ISO code by feeding `{ languages: ["en-" + countryCode] }` or by adding a
  small `geoSource` adapter that returns an ISO code to `createCatalog().findCountryByIso`.
- **Another place** — add a `Country` + `Variety` and a `words/<id>.json` file; the picker and
  routes pick it up automatically.

## Location detection

`detectCountry()` tries ISO codes from locale region tags first (`en-NZ` → `nz`), then a curated
time-zone table (`Asia/Kolkata` → `in` → South Asia). It is pure and covered by tests with
injected signals. `HomePage` reads the browser guess through `useSyncExternalStore`; `/c/:id`
bypasses it entirely.

## Styling

- Design tokens are Tailwind v4 theme variables in `src/styles/global.css` (`--color-paper`,
  `--color-ink`, `--font-display`, `--shadow-pop*`, custom `desk`/`wide` breakpoints).
- Components use Tailwind utilities; repeated patterns live in small modules (`buttonStyles`,
  `accentVars`, `WordCard`).
- Per-variety accents are passed as CSS custom properties (`--accent`, `--accent-soft`) through
  `accentVars()`, so cards stay themeable without generating dynamic Tailwind classes.
- Custom utilities (`marker-highlight`, `ticker-fade`) cover what utilities cannot express.

## Testing

- `src/content/catalog.test.ts` — shipped data invariants + `createCatalog` failure modes
- `src/features/countries/detect-country.test.ts` — detection precedence and fallbacks
- `src/features/trends/sparkline.test.ts` — geometry math and edge cases
- `src/features/surprise/*.test.ts` — stamp text fitting and random word selection
- `src/app/app.test.tsx` — user-facing flows with Testing Library and a memory router
  (country page, picker, word page, 404)

## Decisions

| Decision                               | Why                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| Vite + React SPA over Astro            | Explicit preference; static hosting; real pages per country/word              |
| Tailwind v4 with CSS-first config      | Tokens live in one CSS file; no `tailwind.config.js`                          |
| Zod validation before bundling         | Production ships a validated catalog snapshot without the validator           |
| `src/content/words/*.json` per place   | Small diffs, easy editorial review, no code changes to add a word             |
| Wiktionary first, Wikipedia fallback   | Dictionary lookup coverage with clearly labeled article pageviews when needed |
| Realm of "new" = new to the dictionary | Editorial stance; UI states it explicitly instead of implying recent coinage  |

## Known gaps (next steps)

- Flag images come from flagcdn.com; self-host small SVGs.
- Spotlight dialog over the grid and share/OG images.
