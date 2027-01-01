# Word Passport

**New dictionary words by place.** A guide to the words the Oxford English
Dictionary added in 2026 — what they mean, why they're interesting, and how the world is looking
them up.

![Word Passport home page](docs/preview-app.png)

> Working title. The visual design reference lives in [`design/mockup/`](design/mockup/); the image
> above is the real app.

## Status

The 2026 catalog and content pipeline are ready for editorial review.

- **Stack**: Vite 8, React 19, TypeScript 6 (strict), Tailwind CSS 4, React Router 8, Zod 4
- **Content layer**: typed editorial files validated at load; bad references or duplicate ids fail
  fast instead of shipping
- **Catalog** covers the March, June and September OED World English releases and six U.S. picks
  from the OED’s March new-entry list, across 15 places.
- **Trends** use monthly English Wiktionary pageviews, with a mapped English Wikipedia article
  as a fallback. Every word links to Google Trends.
- **Pronunciations**: official OED factsheet IPA and respellings for 109 of the 122 OED entries
  (105 of the 118 cards; 330 accent variants — British, U.S. and regional), with OED audio clips
  where available on cards and the full accent list on word pages. The 13 multiword compounds
  without an OED pronunciation block are skipped.
- **Surprise stamp**: a stylised 3D rubber stamp in the hero collage (and a compact pill beside the
  picker on small screens). Clicking it stomps, leaves an ink imprint with the chosen word and
  country, then cross-fades to that word page via the View Transitions API. Reduced-motion users
  navigate straight away.

## Quick start

Requires Node 22.12+ (see `.nvmrc`).

```bash
npm install
npm run dev
```

| Script                           | What it does                                                        |
| -------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                    | Start the Vite dev server                                           |
| `npm run build`                  | Type-check, build and prerender to `dist/`                          |
| `npm run preview`                | Serve the production build locally                                  |
| `npm run typecheck`              | `tsc -b` across app + node projects                                 |
| `npm run lint`                   | ESLint (flat config, strict type-aware rules)                       |
| `npm run lint:fix`               | ESLint with `--fix`                                                 |
| `npm run lint:css`               | Stylelint for `src/**/*.css`                                        |
| `npm run lint:css:fix`           | Stylelint with `--fix`                                              |
| `npm run format`                 | Prettier (includes Tailwind class sorting)                          |
| `npm run format:check`           | Prettier check                                                      |
| `npm run test`                   | Vitest (jsdom + Testing Library)                                    |
| `npm run test:watch`             | Vitest watch mode                                                   |
| `npm run test:coverage`          | Vitest with V8 coverage                                             |
| `npm run content:ingest`         | Refresh OED candidates from cached release pages                    |
| `npm run content:validate`       | Validate the catalog snapshot                                       |
| `npm run content:trends`         | Fetch monthly Wikimedia pageviews for mapped entries and articles   |
| `npm run content:pronunciations` | Refresh OED IPA, respellings and audio URLs from cached entry pages |
| `npm run content:review`         | Regenerate `docs/review/editorial-review.md` from `src/content`     |
| `npm run check`                  | Typecheck, lint, css lint, format, tests (CI also runs build)       |

A pre-commit hook (Husky + lint-staged) lints and formats staged files.

## Project structure

```text
.
├─ design/mockup/            # Approved visual reference (HTML + previews), not shipped
├─ docs/
│  ├─ architecture.md        # Layers, data model, pipeline, extension points
│  └─ review/editorial-review.md  # Generated review sheet (content:review)
├─ public/                   # Static files served as-is
├─ scripts/                  # Node scripts run with tsx (content tooling)
├─ src/
│  ├─ app/                   # Router, layout route, error page
│  ├─ components/
│  │  ├─ layout/             # SiteHeader, SiteFooter, AppLayout
│  │  └─ ui/                 # Primitives: Button styles, Container, Flag
│  ├─ content/               # Content layer: schemas, registries, words/*.json, trends + pronunciations
│  ├─ features/
│  │  ├─ countries/          # Hero, picker, country view, detection
│  │  ├─ surprise/           # Rubber stamp button, imprint, choreography CSS
│  │  ├─ trends/             # Sparkline geometry + SVG component
│  │  └─ words/              # Word card, outbound link builders
│  ├─ lib/                   # Framework-agnostic helpers (cn, CSS vars, geo)
│  ├─ pages/                 # Route components
│  ├─ styles/global.css      # Tailwind import, design tokens, base styles, custom utilities
│  └─ test/setup.ts          # Vitest setup (jest-dom)
├─ eslint.config.js          # Flat ESLint config
├─ stylelint.config.js       # Stylelint config for Tailwind CSS
└─ vite.config.ts            # Vite + React + Tailwind, `@/` alias
```

## Content model

Places and varieties are separate on purpose: the OED files words under a **variety of English**
(Welsh English, East African English…), while the **place** is what visitors pick. One place maps
to one variety; a variety can cover several countries (Kenya, Tanzania and Uganda all resolve to
East Africa).

- `src/content/countries.ts` — places in display order, ISO codes for location detection, flag
  codes, and the variety they show
- `src/content/varieties.ts` — variety label, accent palette, release link
- `src/content/words/<place>.json` — editorial entries, one file per place
- `src/content/trends.json` — generated Wikimedia pageview series keyed by word id
- `src/content/pronunciations.json` — generated OED IPA, respellings and audio URLs keyed by OED
  entry key
- `data/trends/google-trends-2026.json` — manually reviewed Google Trends queries and weekly
  scores for words without Wikimedia charts
- `src/content/schema.ts` — Zod schemas and types; `catalog.ts` builds the read model and enforces
  invariants; `index.ts` exports the singleton `catalog`

Each word entry carries `id`, `word`, `partOfSpeech`, `addedIn` (e.g. `2026-09`), `status`
(`new-entry` | `new-sense` | `revised`), `gloss`, `backstory`, `tags`, `source`, and optionally
`additionalSources`, `wiktionaryTitle` and `wikipediaTitle`. Glosses and backstories are original
copy; every entry links to its dictionary source.

### Editing content

1. Run `npm run content:ingest` to rebuild `data/candidates/oed-2026.json`. Use
   `npm run content:ingest -- --refresh` to re-fetch the OED pages.
2. Edit the relevant `src/content/words/<place>.json`. Set `wiktionaryTitle` to the title of the
   corresponding English Wiktionary entry when available. Use `wikipediaTitle` for a relevant
   Wikipedia fallback and keep the article’s actual title.
3. Run `npm run content:trends` to update the charts. Set `WORD_PASSPORT_USER_AGENT` to identify
   your installation to Wikimedia when running it as recurring automation.
4. Run `npm run content:pronunciations` to refresh `src/content/pronunciations.json` from the OED
   entry pages (cached HTML lives in `data/raw/oed-entries/`).
5. Run `npm run content:review` to refresh the review sheet and `npm run check` to validate the
   editorial coverage and content.

See [docs/architecture.md](docs/architecture.md) for the pipeline and how to plug in new
dictionaries, trend providers or geo sources.

## Deployment

Live at [word-passport.pages.dev](https://word-passport.pages.dev) on Cloudflare Pages. Pushes to
`master` automatically build and deploy to production; other branches get preview deployments.

The build in `dist/` contains HTML for the homepage and every place and word, plus a sitemap,
`robots.txt`, and a custom 404 page. Cloudflare Pages serves the HTML at extensionless URLs.
React hydrates the pages in the browser, and the homepage can then select a place using the
browser’s locale and time zone (`src/lib/geo.ts`).

Product analytics use PostHog (`src/app/analytics.ts`), initialized once in `src/main.tsx`.
Pageviews are captured on initial load and on client-side route changes. The project key and host
default to the Word Passport PostHog project; override them with `VITE_POSTHOG_KEY` and
`VITE_POSTHOG_HOST` when needed (see `.env.example`).

## Roadmap

- [ ] Review glosses and backstories in the editorial sheet
- [ ] Spotlight dialog over the country grid with deep links
- [x] Cloudflare Pages deploy
- [ ] Geo header adapter
- [ ] Self-host flag SVGs; trim the client bundle (validation at build time)
