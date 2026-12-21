# Design Guidelines

## Principles

1. **The map is the dominant element.** Interface elements float over it
   and stay thin, translucent and few.
2. **Editorial, not dashboard.** Serif headings, generous spacing, hairline
   dividers instead of boxes, cards and shadows.
3. **Restraint.** Muted geographic colors; one accent color for selection.
4. **Show the source.** Every number carries its year and source, in a
   quieter tone than the number itself.

## Tokens

All tokens live in `src/app/globals.css` (`@theme` block). Tailwind exposes
each one as utility classes (`bg-ocean`, `text-ink-muted`, `border-line`…).

| Token | Value | Use |
|---|---|---|
| `ocean` | `#0b1016` | Page and sea background |
| `surface` / `surface-raised` | `#111821` / `#17202b` | Panels |
| `line` / `line-strong` | warm white at 9% / 18% | Hairline borders |
| `ink` | `#e8e4da` | Primary text (warm off-white) |
| `ink-muted` / `ink-faint` | `#a19d93` / `#8c887f` | Secondary / tertiary text (`ink-faint` raised from `#6d6a63` in Phase 8 to reach 4.5:1 on every surface) |
| `land` | `#27303a` | Land with no classification |
| `accent` | `#c9a96e` | Selection, focus (muted brass) |
| `data` | `#b8924a` | Single-series chart marks (deeper brass; passes the lightness, chroma and contrast checks on `surface`) |

### Archetype colors

Defined in `src/config/taxonomy.ts` and listed in [TAXONOMY.md](TAXONOMY.md):
eleven muted hues in a narrow lightness band (OKLCH L 0.50–0.69) so no
category shouts over the others. Rules:

- Color always comes with a name (legend, tooltip, panels) — never color alone.
- Hover and selection lighten the entity's own hue; the brass accent marks
  the selected outline.
- Unclassified entities keep the neutral `land` color.
- Map labels use the strong ink (not the accent) when selected, because brass
  text disappears on warm archetype colors.

## Typography

- **Source Serif 4** (`font-serif`): brand, headings, country names.
- **Inter** (`font-sans`): interface text, labels, numbers.
- Numbers in tables use the `.tabular` class so digits align.

Fonts are self-hosted at build time through `next/font`.

## Country side panel

- Floats at the right, 400 px wide, full height of the map minus a 16 px margin;
  sections separated by hairlines, uppercase micro-headings.
- Order: identity (flag, name, legal status, capital, continent, subregion) →
  economic archetype → main indicators → political and institutional structure
  → economic structure (system, productive structure, rationale, sector bars).
- Every number shows its year and source; values at least four years older than
  the newest data carry an "older data" mark. Missing values read
  *Data unavailable* in italics.
- Sector shares are thin neutral bars on a common 0–100 % scale; color stays
  reserved for archetypes.

## Explore panel

- Floats at the left, 300 px wide, same frame as the country panel; can be
  hidden (a small *Explore* button then shows "X of 242" while filters are active).
- Order: title → search → "Showing X of 242 entities" + *Reset all* →
  collapsible filter groups (archetype open by default) → note on coverage →
  no-results message and active-filter chips → footer with the map layer and
  the data reference dates.
- Options are checkbox rows with their faceted count on the right; options with
  no match are faded but clickable. Archetype rows carry the color swatch and
  act as the legend (hover/focus highlights the archetype on the map).
- Filtered-out entities fade to the dimmed opacity; selection and hover still
  work on them.

## Screen sizes (Phase 8)

| Mode | Width | Map page |
|---|---|---|
| Wide | ≥ 1280 px | Explore panel (left) and country panel (right) side by side |
| Compact | 640–1279 px (tablets, small laptops) | Same panels; selecting a country folds the explore panel (the *Explore* button reopens it) |
| Phone | < 640 px | Explore panel closed at first and opens over the whole map; the country panel is a bottom sheet over half the map, expandable to full height |

Defined once in `src/config/layout.ts` and read by `useLayoutMode`. The camera
leaves room for whatever panels are open (left, right or bottom). On phones the
top navigation uses short labels (*Map*, *About*) and hides upcoming items.
The profile and methodology pages are single-column reading pages at every
width; the profile's table of contents appears from 1024 px.

## Accessibility (Phase 8)

- Text colors reach WCAG AA contrast (4.5:1) on every surface.
- Keyboard order follows the reading order: *Skip to main content* → navigation
  → explore panel (search, filters) → map and its controls → country panel.
  Panels float above the map with `z-index`, so their visual position does not
  depend on document order.
- The country panel's scrolling area is focusable, so it can be scrolled with
  the keyboard. Escape closes the selection.
- `npm run test:e2e` runs axe on the map, the map with a selected country, a
  profile and the methodology page; any WCAG A/AA violation fails the suite.

## Full country profile

- A reading page, not a dashboard: one column of sections up to the full
  width of `max-w-6xl`, a sticky table of contents on the left (≥ 1024 px),
  serif section titles, hairline rules between sections.
- Headline numbers use large serif figures with the year and source in
  `ink-faint` below; secondary numbers use the same list as the side panel.
- **Charts** (Recharts): horizontal bars for shares, one series in the `data`
  hue, bars at most 14 px thick with a 4 px rounded end, category names on the
  axis and the value written at the bar end (no legend for a single series, no
  gridlines). Hovering a bar shows its definition. Each chart has a
  visually hidden table with the same numbers.
- Strengths and vulnerabilities are two columns, each marked by an icon and a
  heading (never color alone); each note's evidence line gives value, year,
  source and threshold.
- Planned content (Historical Context) is labelled *planned* and written in
  italic `ink-faint`, like missing data.

## Methodology page

Generated from the configuration (`src/config/`): archetypes with color,
criteria, examples and counts; the three dimensions; every indicator with its
source series; every structural-note rule. Nothing on it is typed by hand
twice, so it cannot drift from the implementation.
