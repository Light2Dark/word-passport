# Architecture

Word Passport is a static site. Every page is built from committed content; nothing is fetched at
runtime except flag images and fonts (fonts are self-hosted via Fontsource; flags come from
flagcdn.com with an emoji fallback).

## Layers

```text
┌─────────────────────────────────────────────────────────────────────┐
│ pages/ + app/            routes, layout, error boundary             │
├─────────────────────────────────────────────────────────────────────┤
│ features/                countries · words · trends                 │
│   country picker, hero, cards, strip, sparkline, word page          │
├─────────────────────────────────────────────────────────────────────┤
│ components/ui            Button styles, Container, Flag             │
├─────────────────────────────────────────────────────────────────────┤
│ content/                 schema (Zod) → catalog (read model)        │
│   countries · varieties · words/*.json · trends.json                │
├─────────────────────────────────────────────────────────────────────┤
│ lib/                     cn, CSS vars, geo guessing, page title     │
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
WordEntry{ id, word, partOfSpeech, addedIn, status, gloss, backstory, tags[],
           source: { dictionary, url }, wikipediaTitle? }
Word     = WordEntry & { countryId, trend: TrendSeries | null }
TrendSeries { source: "wikipedia-pageviews", title, year, points[{ month, views }], fetchedAt }
```

`createCatalog()` in [`src/content/catalog.ts`](../src/content/catalog.ts) validates raw inputs
and throws on:

- duplicate country, variety or word ids
- a country pointing at a missing variety
- an ISO code mapped to two places
- a word file with no country, or two files for one country
- trend data for an unknown word

Because the catalog is built at module load, `npm run build` fails before anything ships. The
same function is exercised directly by tests in [`catalog.test.ts`](../src/content/catalog.test.ts).

### Why places and varieties are separate

The seven words from the Caribbean update are largely Trinidadian; East African English spans
Kenya, Tanzania and Uganda; "Malaysia & Singapore" is one OED variety. Modelling `Country` as the
thing visitors pick and `Variety` as what the OED calls it keeps labels honest without making
visitors pick a linguistics term. `Country.isoCodes` powers location detection: any covered
country code resolves to its place (e.g. `ke`, `tz`, `ug` → East Africa).

Wales and Scotland have empty `isoCodes` because IP geolocation only reports `GB`; the browser
guess returns nothing for them, which is honest. An edge header could later map constituent
regions if the host provides it.

## Content lifecycle

```text
dictionary releases ──► ingest candidates ──► editorial overlay ──► trend enrichment ──► catalog
   (OED, M-W, …)         scripts/ingest-*      src/content/words   scripts/fetch-*     src/content/index.ts
```

1. **Candidates** (planned, `scripts/ingest-oed.ts`): fetch OED World English release pages into
   `data/raw/` (cached snapshots), parse the "Full list" blocks into `{ variety, word, pos,
quarter, status }`. Candidates are never published directly.
2. **Editorial** (`src/content/words/*.json`): the words we actually show, with original gloss,
   backstory and tags written or approved by a human. `npm run content:review` renders the whole
   set into `docs/review/editorial-review.md` as a single review sheet.
3. **Trends** (planned, `scripts/fetch-trends.ts`): for entries with a `wikipediaTitle`, fetch
   monthly pageviews from the Wikimedia REST API and write `src/content/trends.json`.
   Missing/empty data stays `null`; the UI shows the no-chart state.
4. **Validation**: `createCatalog()` + tests + CI. Everything in `src/content` is committed, so
   builds are deterministic and never hit third-party APIs.

### Extension points

- **Another dictionary** — add an ingestor under `scripts/` that emits candidates, extend
  `dictionaryIdSchema` in `schema.ts`, add a label to `src/features/words/links.ts`, and write
  entries with the new `source.dictionary`.
- **Another trend signal** — add a new union member to `trendSeriesSchema` (e.g. a Google Trends
  proxy) plus a fetch script. `Sparkline` only cares about `values[]`; `trendValues()` maps points
  to numbers.
- **A geo source** — `detectCountry(catalog, signals)` takes `{ languages, timeZone }`. An edge
  header can supply the ISO code by feeding `{ languages: ["en-" + countryCode] }` or by adding a
  small `geoSource` adapter that returns an ISO code to `createCatalog().findCountryByIso`.
- **Another place** — add a `Country` + `Variety` and a `words/<id>.json` file; the picker, strip
  and routes pick it up automatically.

## Location detection

`detectCountry()` tries ISO codes from locale region tags first (`en-NZ` → `nz`), then a curated
time-zone table (`Asia/Kolkata` → `in` → South Asia). It is pure and covered by tests with
injected signals. `HomePage` memoizes the browser read; `/c/:id` bypasses it entirely.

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
- `src/app/app.test.tsx` — user-facing flows with Testing Library and a memory router
  (country page, picker, strip navigation, word page, 404)

## Decisions

| Decision                               | Why                                                                          |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| Vite + React SPA over Astro            | Explicit preference; static hosting; real pages per country/word             |
| Tailwind v4 with CSS-first config      | Tokens live in one CSS file; no `tailwind.config.js`                         |
| Zod validated at load                  | Content errors fail the build; one schema shared by app and future scripts   |
| `src/content/words/*.json` per place   | Small diffs, easy editorial review, no code changes to add a word            |
| Wikipedia pageviews as the trendline   | Reliable, free, honest; Google Trends remains an outbound link               |
| Realm of "new" = new to the dictionary | Editorial stance; UI states it explicitly instead of implying recent coinage |

## Known gaps (next steps)

- Client bundle is ~500 kB (150 kB gzip) because Zod runs in the browser; move validation into a
  build-time plugin or generated module.
- Flag images come from flagcdn.com; self-host small SVGs.
- Full 2026 content coverage (~120 OED new entries) and real trend data are pending.
- Spotlight dialog over the grid, share/OG images, and Cloudflare Pages deployment.
