# Word Passport

**What did your country give English in 2026?** A place-by-place guide to the words dictionaries
added this year — what they mean, why they're interesting, and how the world is looking them up.

![Word Passport home page](docs/preview-app.png)

> Working title. The visual design reference lives in [`design/mockup/`](design/mockup/); the image
> above is the real app.

## Status

Repository foundation + first vertical slice:

- **Stack**: Vite 8, React 19, TypeScript 6 (strict), Tailwind CSS 4, React Router 8, Zod 4
- **Content layer**: typed editorial files validated at load; bad references or duplicate ids fail
  fast instead of shipping
- **First slice**: 74 sample words across 15 places, ported from the mockup; routes for `/`,
  `/c/:countryId`, `/w/:wordId`; location-aware default country; trend component with a no-chart
  state
- **Not wired yet**: OED ingest script, Wikipedia pageview fetch (so every card currently shows
  the no-chart state), spotlight dialog over the country grid, edge geo header

## Quick start

Requires Node 22.12+ (see `.nvmrc`).

```bash
npm install
npm run dev
```

| Script                   | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `npm run dev`            | Start the Vite dev server                                       |
| `npm run build`          | Type-check and build to `dist/`                                 |
| `npm run preview`        | Serve the production build locally                              |
| `npm run typecheck`      | `tsc -b` across app + node projects                             |
| `npm run lint`           | ESLint (flat config, strict type-aware rules)                   |
| `npm run lint:fix`       | ESLint with `--fix`                                             |
| `npm run lint:css`       | Stylelint for `src/**/*.css`                                    |
| `npm run format`         | Prettier (includes Tailwind class sorting)                      |
| `npm run format:check`   | Prettier check                                                  |
| `npm run test`           | Vitest (jsdom + Testing Library)                                |
| `npm run test:watch`     | Vitest watch mode                                               |
| `npm run test:coverage`  | Vitest with V8 coverage                                         |
| `npm run content:review` | Regenerate `docs/review/editorial-review.md` from `src/content` |
| `npm run check`          | Everything CI runs: typecheck, lint, css lint, format, tests    |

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
│  ├─ content/               # Content layer: schemas, registries, words/*.json, trends.json
│  ├─ features/
│  │  ├─ countries/          # Hero, picker, country view, strip, detection
│  │  ├─ trends/             # Sparkline geometry + SVG component
│  │  └─ words/              # Word card, outbound link builders
│  ├─ lib/                   # Framework-agnostic helpers (cn, CSS vars, geo, page title)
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
- `src/content/trends.json` — generated Wikipedia pageview series keyed by word id (empty for now)
- `src/content/schema.ts` — Zod schemas and types; `catalog.ts` builds the read model and enforces
  invariants; `index.ts` exports the singleton `catalog`

Each word entry carries `id`, `word`, `partOfSpeech`, `addedIn` (e.g. `2026-09`), `status`
(`new-entry` | `new-sense` | `revised`), `gloss`, `backstory`, `tags`, `source`, and optionally
`wikipediaTitle`. Glosses and backstories are original copy; every entry links to its dictionary
source.

### Editing content

1. Edit the relevant `src/content/words/<place>.json`.
2. `npm run content:review` refreshes the review sheet.
3. `npm run check` validates schema, references and tests.

See [docs/architecture.md](docs/architecture.md) for the pipeline and how to plug in new
dictionaries, trend providers or geo sources.

## Deployment

The build in `dist/` is fully static. Recommended target: Cloudflare Pages with a SPA fallback
(`/*` → `/index.html`). Until a Pages Function supplies an edge country header, the default place
is guessed client-side from `Intl` locale and time zone (`src/lib/geo.ts`).

## Roadmap

- [ ] OED World English ingest → cached snapshots → editorial candidates (`scripts/ingest-oed.ts`)
- [ ] Wikipedia pageview fetch → `src/content/trends.json` (`scripts/fetch-trends.ts`)
- [ ] Full 2026 coverage (~120 new OED entries) + US picks, reviewed from the sheet
- [ ] Spotlight dialog over the country grid with deep links
- [ ] Cloudflare Pages deploy + geo header adapter
- [ ] Self-host flag SVGs; trim the client bundle (validation at build time)
