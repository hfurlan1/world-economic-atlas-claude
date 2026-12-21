# Economic Archetype Taxonomy and Classification Methodology

The configuration in code is the single source of truth:

| What | File |
|---|---|
| Eleven archetypes (ID, code, name, description, color, examples, criteria) | `src/config/taxonomy.ts` |
| Political system, economic system and productive structure vocabularies | `src/config/dimensions.ts` |
| Sources referenced by classifications | `src/config/sources.ts` |

This document explains the method. The archetype definitions themselves are in
[MASTER_SPEC.md §5](MASTER_SPEC.md) (v1.2).

## Owner decisions (Phase 2, 2026-12-21)

1. **Eleventh archetype.** Low-income aid- or remittance-dependent and
   conflict-affected economies (Nepal, Tajikistan, Yemen, Somalia…) fitted none
   of the ten archetypes. The owner chose to add **Category 11 — Fragile and
   Aid-Dependent Economies** (name proposed by the agent; open to revision).
2. **Political regime vocabulary.** Regime type follows V-Dem's *Regimes of
   the World* (four categories), plus separate *regime form* tags (one-party,
   military-led, ruling monarchy) and *Not applicable* for non-sovereign
   entities.

## Owner decisions (Phase 6, 2026-12-21) — MASTER_SPEC v1.2

3. **Archetype 04 widened.** Renamed *Tourism-Dependent Economy*
   (`tourism-dependent`, formerly `tourism-island`). Its first criterion is now
   "small economy: island, archipelago, microstate or small territory", so that
   Andorra, Macau, Monaco, Montenegro and Albania fit; larger diversified
   economies with big tourism sectors (Croatia, Greece, Spain) keep tourism as a
   secondary archetype or productive-structure tag.
4. **Archetype 11 renamed.** *Aid- and Remittance-Dependent Economy*
   (`aid-remittance-dependent`, formerly `fragile-aid-dependent`). Criteria
   unchanged in substance; budget transfers from another state now count as
   external finance, and fragility is mentioned in the rationale only where it
   applies, so remittance economies such as El Salvador or Tonga are not labelled
   "fragile".

## The eleven archetypes

| Code | ID | Name | Color | Examples |
|---|---|---|---|---|
| 01 | `state-capitalism` | State Capitalism | `#c7664c` | China |
| 02 | `state-socialism` | State Socialism | `#9b4b63` | Cuba, Laos |
| 03 | `centralized-authoritarian` | Centralized Authoritarian Economy | `#87458b` | North Korea |
| 04 | `tourism-dependent` | Tourism-Dependent Economy | `#3caeb3` | Maldives, Seychelles, Fiji, Bahamas |
| 05 | `resource-rentier` | Resource-Rentier Economy | `#cf8b33` | Saudi Arabia, Qatar, Kuwait |
| 06 | `financial-trade-hub` | Global Financial and Trade Hub | `#a588e1` | Singapore, Luxembourg, Hong Kong |
| 07 | `advanced-industrial` | Advanced Industrial Economy | `#4966a8` | Germany, Japan, South Korea |
| 08 | `commodity-agro-export` | Commodity and Agro-Export Economy | `#938518` | Brazil, Paraguay, Chile, Australia |
| 09 | `emerging-industrializing` | Emerging Industrializing Economy | `#7cab5c` | India, Indonesia, Vietnam, Bangladesh |
| 10 | `advanced-services` | Advanced Service Economy | `#148fbe` | Switzerland, Denmark, Netherlands |
| 11 | `aid-remittance-dependent` | Aid- and Remittance-Dependent Economy | `#179a74` | Nepal, Tajikistan, Yemen, Somalia |
| — | `unclassified` | Unclassified | land color | — |

Each archetype's classification criteria are listed in `src/config/taxonomy.ts`.

## Two kinds of classification

The atlas keeps a strict separation (MASTER_SPEC §12):

| Kind | Dimensions | Produced by | File |
|---|---|---|---|
| **Institutional classification** (sourced) | Political regime type, regime forms, institutional structure | `npm run data:registry` from V-Dem and the CIA World Factbook | `src/data/classifications/institutional.json` (generated) |
| **Analytical classification** (project-made) | Primary and secondary archetypes, economic system, productive structure | Written by hand, with rationale | `src/data/classifications/analytical.json` |

### Political system

- **Regime type** = V-Dem `v2x_regime` (Regimes of the World), latest year
  available (2025 in dataset v16). It describes how power *actually* operates.
  Microstates V-Dem does not cover show *Data unavailable*; dependent
  territories, SARs without V-Dem coverage and other non-sovereign entities
  show *Not applicable*. V-Dem codes Hong Kong, Somaliland and Palestine (West
  Bank) separately; those values are used with a note.
- **Regime forms** are tags derived from the Factbook's own wording:
  "communist"/"single-party" → one-party; "military regime"/"military junta" →
  military-led; "absolute monarchy"/"federation of monarchies" → ruling
  monarchy. Further analytical tags are planned but not yet added.
- **Institutional structure** = the *constitutional form*, mapped from the
  Factbook "Government type" text by keyword rules (`build_registry.py`), with
  documented overrides where the wording needs judgement (e.g. Switzerland's
  directorial system, the United States' "constitutional federal republic").
  The original Factbook wording is kept in `sourceText` for auditing.

Constitutional structure and regime operation are deliberately separate: e.g.
Belarus is a *presidential republic* (structure) and a *closed autocracy*
(regime).

### Analytical classifications

Rules (MASTER_SPEC §5):

- Exactly one **primary archetype** — the most significant overall economic
  structure. It determines the map color.
- Zero, one or two **secondary archetypes** for other relevant characteristics.
- `unclassified` when evidence is insufficient — never forced.
- One **economic system** and one or more **productive structure** tags.
- Every record has a **rationale**, **sources**, a **status**
  (`provisional` → `reviewed` after owner review) and a **review date**.
- Rationales are qualitative. They must not contain statistics; numbers come
  from the indicator pipeline (Phase 3) with source and year.

### Phase 2 pilot (34 entities, `reviewed`)

The pilot covers every MASTER_SPEC example (including the four Category 11
examples) plus Mongolia and Kazakhstan, which complete the spec's
Brazil → China → Mongolia → Kazakhstan exploration route. The owner reviewed
and approved all 34 on 2026-12-21, including these judgement calls:

| Entity | Choice | Why it needs review |
|---|---|---|
| Laos | Archetype *State Socialism*, economic system *Market socialism* | The spec notes "institutional distinctions"; the market reforms are reflected in the economic system rather than the archetype. |
| Vietnam | Archetype *Emerging Industrializing*, system *Market socialism* | Archetype follows the spec example; the one-party socialist framework appears in the economic system and V-Dem regime. |
| Singapore | Economic system *Mixed market* | Very open economy, but with large state investment companies. |
| Mongolia | Primary *Commodity and Agro-Export*, secondary *Resource-Rentier* | Mining dominates exports and the budget; could be primary *Resource-Rentier*. |
| Kazakhstan | Primary *Resource-Rentier*, secondary *Commodity and Agro-Export* | Oil and gas dominate exports and revenue. |
| Yemen, Somalia | Economic system *Other documented hybrid* | Conflict-fragmented economies fit no standard system. |

### Phase 6: all remaining entities (208, `reviewed`)

Method:

1. `npm run data:evidence` gathers, for every entity, the World Bank indicators
   the archetype criteria refer to (export composition, resource rents, tourism
   receipts, remittances, aid, trade openness, manufacturing, financial services,
   income group) and the Factbook's main export commodities, in
   `docs/reviews/classification-evidence.csv` (sources and years included).
2. Each entity was classified against the criteria using that evidence and the
   Factbook's economic overview. Rules of thumb applied for consistency:
   - **Resource-Rentier** when hydrocarbon or mineral rents dominate exports
     *and* government revenue; economic system *Rentier state* only where they
     provide most government revenue (Gulf states, Algeria, Angola…), otherwise
     *Mixed market* (Nigeria, Trinidad and Tobago, Botswana).
   - **Commodity and Agro-Export** when primary commodities dominate exports but
     revenue does not depend on them as heavily, including mineral exporters
     whose mines are run by private companies (Zambia, Peru — like Chile).
   - **Aid- and Remittance-Dependent** when aid, remittances (roughly a fifth of
     GDP or more) or budget transfers are the most significant external
     finance.
   - **Advanced Industrial** vs **Advanced Service**: high-income economies with
     manufacturing around 15 % of GDP or more and complex manufactured exports
     are industrial; otherwise services, with industry as a secondary archetype
     where relevant.
3. Entities with no resident economy (uninhabited territories, Antarctica) or
   without sufficient sourced data (Somaliland, Northern Cyprus, Åland, Western
   Sahara, Montserrat, Christmas and Cocos Islands, Vatican City) get an
   `unclassified` record whose rationale explains why; the country panel shows
   that reason.
4. Judgement calls (58) are listed with the alternative considered in
   [reviews/PHASE6_CLASSIFICATION_REVIEW.md](reviews/PHASE6_CLASSIFICATION_REVIEW.md).
   The owner reviewed them and approved all 208 classifications as proposed on
   2026-12-21.

## Structural strengths and vulnerabilities (Phase 7)

Owner decision (2026-12-21): the full profile's *Structural Strengths and
Vulnerabilities* are **generated from data**, not written by hand. Each rule
reads sourced indicators and fires above or below a fixed threshold; a note
always shows the value, year, source and threshold that produced it. Rules live
in `src/config/structuralNotes.ts` and are listed on the methodology page.

| Kind | Note | Rule |
|---|---|---|
| Strength | Very high human development | HDI ≥ 0.800 (UNDP tier) |
| Strength | Long life expectancy | ≥ 80 years |
| Strength | Manufacturing export base | manufactures ≥ 70 % of merchandise exports **and** manufacturing ≥ 10 % of GDP |
| Strength | High-technology exports | ≥ 25 % of manufactured exports |
| Strength | Diversified merchandise exports | each of the five product groups < 40 % |
| Vulnerability | Concentration in fuels / ores and metals | ≥ 50 % of merchandise exports |
| Vulnerability | Concentration in agricultural goods | food + agricultural raw materials ≥ 60 % |
| Vulnerability | Dependence on natural resource rents | ≥ 20 % of GDP |
| Vulnerability | Dependence on international tourism | receipts ≥ 40 % of total exports |
| Vulnerability | Dependence on remittances | ≥ 10 % of GDP |
| Vulnerability | Dependence on development aid | ≥ 10 % of GNI |
| Vulnerability | High inflation / high unemployment | ≥ 15 % |
| Vulnerability | Low human development | HDI < 0.550 (UNDP tier) |
| Vulnerability | Short life expectancy | < 60 years |

Except for the UNDP tiers, thresholds are project conventions. The notes flag
features; they do not rate economies and they do not change classifications.
On the current data, 201 of 242 entities get at least one note.

The *Historical Context* section is planned: concise summaries will be written
region by region and reviewed by the owner before publication.

## Colors

Eleven muted hues stepped for the dark map (OKLCH lightness 0.50–0.69,
chroma ≥ 0.10, contrast ≥ 3:1 against the ocean except 03 at 2.96:1). They
were checked with a colour-vision-deficiency validator: **no palette of eleven
categories can keep every pair distinguishable** for all readers (the closest
pair, 02/03, differs by ΔE 8 in normal vision; some pairs are close under
red-green deficiency). Color is therefore never the only cue:

- the legend shows code, swatch and name;
- hovering or focusing a legend item fades every other archetype on the map;
- the tooltip and the selection panel always name the archetype.

Unclassified entities keep the neutral land color.
