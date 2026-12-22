# World Economic Atlas

An interactive educational and analytical atlas of the world's economic
archetypes, political systems, productive structures and development
indicators. The map is the interface; the economy is the subject.

> **Live site:** <https://world-economic-atlas-claude.vercel.app/>
>
> Status: **Phase 8 complete and deployed**. See
> [docs/DEVELOPMENT_LOG.md](docs/DEVELOPMENT_LOG.md) for current progress.

## Technology stack

| Technology | Role in this project |
|---|---|
| [Next.js 16](https://nextjs.org/) (App Router) | Application framework: pages, routing, production build |
| [React 19](https://react.dev/) | Reusable interface components (panels, filters, indicators) |
| [TypeScript](https://www.typescriptlang.org/) | Typed data schemas for countries, classifications and indicators |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling through centralized design tokens (`src/app/globals.css`) |
| [MapLibre GL JS](https://maplibre.org/) | Interactive world map |
| [Recharts](https://recharts.org/) | Indicator charts on the full country profile (sector value added, export composition) |
| [Lucide React](https://lucide.dev/) | Icons |
| [Vercel](https://vercel.com/) | Hosting and deployment |

No external database and no API keys are required: all data is stored as
versioned files inside the repository.

## Requirements

- [Node.js](https://nodejs.org/) **22.6 or newer** (22 or 24 LTS).
- npm (installed together with Node.js).
- Git.
- Python 3.10+ — only to rebuild data with `npm run data:registry` (not needed to run the site).

## Installation

Run these commands in a terminal, in the folder where you keep projects:

```bash
git clone https://github.com/hfurlan1/world-economic-atlas-claude.git
cd world-economic-atlas-claude
npm install
```

`npm install` downloads every library listed in `package.json` into a local
`node_modules/` folder. It takes a minute or two the first time.

## Local development

```bash
npm run dev
```

Then open <http://localhost:3000> in a browser. The page reloads
automatically when a source file changes. Stop the server with `Ctrl+C`.

## Quality checks

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript types across the whole project |
| `npm run lint` | Code quality rules (ESLint) |
| `npm test` | Unit tests of the filter logic and the structural-note rules (Node.js built-in test runner, needs Node.js 22.6+) |
| `npm run build` | Full production build — must pass before deploying |
| `npm run test:e2e` | Browser tests (Playwright) of the production build: map, filters, profiles, methodology, accessibility (axe), tablet and phone layouts. Run `npm run build` first; the first time on a computer, run `npx playwright install chromium` |
| `npm start` | Serves the production build locally (after `npm run build`) |

## Data scripts

| Command | What it does |
|---|---|
| `npm run data:geo` | Rebuilds the map boundary files from Natural Earth (only needed when updating boundaries; outputs are committed) |
| `npm run data:registry` | Rebuilds the entity registry and the sourced political classifications (UN M49, CIA World Factbook, V-Dem). Needs Python 3 and `pip install -r scripts/requirements.txt` |
| `npm run data:indicators` | Rebuilds the indicator snapshot (World Bank, UNDP, IMF). Add `-- --refresh` to download the latest data again. Needs Python 3 |
| `npm run data:trade` | Rebuilds the main export/import goods and partners from the pinned CIA World Factbook snapshot. Needs Python 3 |
| `npm run data:evidence` | Rebuilds the classification evidence table (`docs/reviews/classification-evidence.csv`) from the World Bank and the Factbook. Needs Python 3 |
| `npm run data:check` | Checks every data file against the taxonomy and vocabularies — run it after editing any classification (needs Node.js 22.6+) |

## Project structure

```
src/
  app/              Pages and routes (Next.js App Router): map, /country/[id], /about
  components/
    atlas/          Explorer state: connects the map with the panels
    explore/        Explore panel: search, filters, legend, active-filter summary
    layout/         Navigation and page frame
    map/            World map, controls, tooltip, loading/error states
    methodology/    Methodology page sections, rendered from the configuration
    panel/          Country side panel and its sections
    profile/        Full country profile: sections, charts (Recharts), trade lists, structural notes
  config/           Taxonomy (archetypes, colors), vocabularies, indicators, structural-note rules, sources
  types/            TypeScript data types (the data "contract")
  lib/
    data/           Data access layer: the only modules that read data files (profileData is server-only)
    filters/        Filter rules and faceted counts (pure functions, unit-tested)
    geo/            Access to the generated boundary index
    map/            Map style, colors, camera rules, MapLibre setup
    profile/        Structural-note evaluation (pure functions, unit-tested)
  data/
    geo/            Generated boundary index
    entities/       Entity registry (generated)
    classifications/ Institutional (generated) and analytical (hand-edited) classifications
    indicators/     Indicator snapshot: core (map) and profile files (generated)
    trade/          Main export/import goods and partners (generated)
public/
  data/geo/         Generated boundary and label files (committed)
  fonts/glyphs/     Map label fonts
e2e/                Browser tests (Playwright): behaviour, accessibility, layouts
scripts/            Data build scripts (run manually)
docs/               Specification, decisions, data sources, development log
```

See [docs/TECHNICAL_DECISIONS.md](docs/TECHNICAL_DECISIONS.md) for the reasoning.

## Documentation

- [docs/MASTER_SPEC.md](docs/MASTER_SPEC.md) — product and engineering specification
- [AGENTS.md](AGENTS.md) — working rules for AI coding agents
- [docs/DEVELOPMENT_LOG.md](docs/DEVELOPMENT_LOG.md) — milestones and status
- [docs/TECHNICAL_DECISIONS.md](docs/TECHNICAL_DECISIONS.md) — architecture decisions
- [docs/DESIGN_GUIDELINES.md](docs/DESIGN_GUIDELINES.md) — visual design system
- [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) — data sources and methodology
- [docs/TAXONOMY.md](docs/TAXONOMY.md) — economic archetypes
- [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) — data structures

## Deployment

The project deploys to [Vercel](https://vercel.com/) with no environment
variables and no API keys. `vercel.json` only states that the repository is a
single Next.js app (the Python files in `scripts/` build the data offline and
are not a service):

1. Sign in to Vercel with the GitHub account that owns the repository.
2. **Add New… → Project**, choose `world-economic-atlas-claude`, keep the
   detected settings (Framework *Next.js*, build command `npm run build`) and
   click **Deploy**.
   If Vercel offers to group `scripts` and `app` into "Services", choose
   **Import single project** on the *app (Next.js)* row instead.
3. Vercel builds the site (about two minutes) and gives it a public address.

The production site is <https://world-economic-atlas-claude.vercel.app/>.

Afterwards, every push to the production branch (`main` by default) is
published automatically, and every other branch gets its own preview address.
The data files are committed, so the build never downloads data.
