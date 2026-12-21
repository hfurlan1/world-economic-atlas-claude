# WORLD ECONOMIC ATLAS
## Master Product & Engineering Specification
**Version:** 1.2  
**Status:** Initial MVP Specification (1.1: eleventh archetype and political regime vocabulary approved by the owner, Phase 2; 1.2: archetypes 04 and 11 widened and renamed by the owner, Phase 6)  
**Interface language:** English

---

# 1. PRODUCT VISION

World Economic Atlas is an interactive educational and analytical platform designed to explore the world's political systems, economic models, productive structures and development indicators.

The central experience is an interactive world map where users can explore countries and territories, identify different economic archetypes, apply classification filters and access detailed country dashboards.

The product combines:

- An interactive geopolitical atlas.
- An economic research platform.
- A cartographic data visualization.
- An educational exploration tool.

The objective is to make complex economic and institutional differences between countries easier to understand through geography and structured information.

**Core principle:**

The map is the interface. The economy is the subject. Exploration is the experience.

# 2. PRODUCT CONFIGURATION

Initial product decisions:

- Geographic coverage: sovereign countries AND dependent/non-sovereign territories.
- Default map visualization: economic archetypes.
- Application language: English.
- Primary experience: interactive desktop-first world map.
- Secondary experience: responsive tablet and mobile interface.
- Initial deployment target: Vercel.
- Initial data architecture: local structured datasets, without requiring an external database.

Territories must have their own economic profiles whenever sufficient information is available, while maintaining explicit links to their sovereign states.

# 3. VISUAL IDENTITY AND DESIGN DIRECTION

Primary visual reference: https://farflung.game

Study the reference website before implementation, focusing on:

- Map-first interface.
- Cartographic presentation.
- Geographical interaction.
- Navigation patterns.
- Spatial composition.
- Typography.
- Visual hierarchy.
- Transitions and interaction feedback.

Create an original visual identity inspired by these principles. Do not copy proprietary assets, branding or exact interface layouts.

## Desired aesthetic

- Sophisticated dark interface.
- Editorial and minimalist design.
- Restrained color palette.
- Muted geographical colors.
- Elegant typography.
- High-quality cartographic rendering.
- Subtle animations.
- Smooth geographical navigation.
- Minimal unnecessary interface elements.

Avoid:
- Generic SaaS dashboard aesthetics.
- Excessive cards and containers.
- Excessive gradients and shadows.
- Unnecessary decorative elements.
- Overly saturated colors.
- Excessive information on the initial screen.

The world map must remain the dominant visual element.

# 4. RECOMMENDED TECHNOLOGY STACK

Use:

- Next.js with App Router.
- React.
- TypeScript.
- Tailwind CSS.
- MapLibre GL JS.
- Recharts.
- Lucide React.
- Vercel.

Use compatible stable dependency versions.

## Architectural principles

Separate the application into:

1. UI components.
2. Map functionality.
3. Country and territory data.
4. Classification logic.
5. Indicator data.
6. Data source and methodology documentation.

Use reusable components and strong TypeScript types.

Avoid monolithic components and unnecessary dependencies.

Do not introduce Supabase or another external database during the initial MVP unless a specific technical requirement makes it necessary.

The architecture should allow future migration to an external database.

# 5. ECONOMIC ARCHETYPE TAXONOMY

Every country or territory should receive:

- Exactly one primary economic archetype.
- Zero, one or two secondary economic archetypes.

The primary archetype determines the default map color.

Secondary archetypes appear in country dashboards and can be used in filters.

## Category 01 — State Capitalism

Economies where the government plays a significant strategic role in investment, credit, major enterprises and key economic sectors.

Examples:
- China.

## Category 02 — State Socialism

Economies characterized by predominant state ownership, centralized planning and restricted or controlled market mechanisms.

Examples:
- Cuba.
- Laos, with institutional distinctions.

## Category 03 — Centralized Authoritarian Economies

Highly centralized economic systems characterized by concentrated political and economic control and limited international market integration.

Example:
- North Korea.

## Category 04 — Tourism-Dependent Economies

*Renamed and widened in version 1.2 (owner decision, Phase 6; formerly "Tourism-Dependent Island Economies").*

Small island, archipelagic or other small economies (microstates, small territories) with substantial dependence on international tourism, hospitality and related services.

Examples:
- Maldives.
- Seychelles.
- Fiji.
- Bahamas.

## Category 05 — Resource-Rentier Economies

Economies where oil, gas, minerals or other natural resources generate a significant share of external revenues and government income.

Examples:
- Saudi Arabia.
- Qatar.
- Kuwait.

## Category 06 — Global Financial and Trade Hubs

Economies strongly integrated into international trade, financial services, logistics and capital flows.

Examples:
- Singapore.
- Luxembourg.
- Hong Kong.

## Category 07 — Advanced Industrial Economies

Developed economies characterized by sophisticated manufacturing, technology, productivity and complex industrial supply chains.

Examples:
- Germany.
- Japan.
- South Korea.

## Category 08 — Commodity and Agro-Export Economies

Economies whose international economic position is significantly influenced by agricultural, mineral and energy commodity exports.

Examples:
- Brazil.
- Paraguay.
- Chile.
- Australia.

## Category 09 — Emerging Industrializing Economies

Economies undergoing structural transformation, industrial expansion, urbanization, productivity growth and integration into global supply chains.

Examples:
- India.
- Indonesia.
- Vietnam.
- Bangladesh.

## Category 10 — Advanced Service Economies

Advanced economies characterized by sophisticated services, knowledge-intensive activities, technology and high-value-added sectors.

Examples:
- Switzerland.
- Denmark.
- Netherlands.

## Category 11 — Aid- and Remittance-Dependent Economies

*Added in version 1.1 (owner decision, Phase 2); renamed in version 1.2 (owner decision, Phase 6; formerly "Fragile and Aid-Dependent Economies").*

Economies where foreign aid, workers' remittances, humanitarian flows or budget transfers from another state are a major source of external finance, often combined with a very narrow productive base and, in some cases, conflict or institutional fragility.

Examples:
- Nepal.
- Tajikistan.
- Yemen.
- Somalia.

## Classification rules

These categories are analytical archetypes, not official international classifications.

They are not mutually exclusive in reality.

A country may have several relevant economic characteristics.

The primary classification must represent its most significant overall economic structure, considering documented evidence.

Secondary classifications represent additional relevant characteristics.

Do not force a classification when sufficient evidence is unavailable.

Use UNCLASSIFIED when necessary.

Create a centralized taxonomy configuration with:

- Category ID.
- Display name.
- Description.
- Color.
- Examples.
- Classification criteria.

# 6. INDEPENDENT CLASSIFICATION DIMENSIONS

In addition to economic archetypes, every country and territory must have three independently filterable classification dimensions.

## A. Political System

Separate the following attributes:

**Regime type** (v1.1: V-Dem *Regimes of the World*, approved by the owner in Phase 2):
- Liberal democracy.
- Electoral democracy.
- Electoral autocracy.
- Closed autocracy.
- Not applicable (non-sovereign entities) / Data unavailable.

**Regime form** (separate tags, may be combined with any regime type):
- One-party state.
- Military-led government.
- Ruling monarchy.

**Institutional structure:**
- Presidential republic.
- Parliamentary republic.
- Semi-presidential republic.
- Constitutional monarchy.
- Absolute monarchy.
- Other documented structures.

Do not confuse constitutional structure with the actual operation of a political regime.

Political classifications must be documented and sourced.

## B. Economic System

Possible classifications:

- Liberal market capitalism.
- Mixed market economy.
- State capitalism.
- Social market economy.
- State socialism.
- Market socialism.
- Rentier state economy.
- Other documented hybrid arrangements.

## C. Productive Structure

Allow multiple classifications:

- Agricultural.
- Industrial.
- Extractive.
- Financial.
- Tourism.
- Technology.
- Service-based.
- Diversified.

Productive structure should ideally be supported by sectoral GDP shares, employment and export composition.

# 7. GEOGRAPHIC COVERAGE

Include:

- Internationally recognized sovereign states.
- Dependent territories.
- Non-sovereign territories with relevant economic profiles.
- Special administrative regions where reliable boundaries and information are available.

Examples of territories to consider:

- Greenland.
- Puerto Rico.
- Hong Kong.
- Macau.
- French Polynesia.
- Bermuda.
- Cayman Islands.
- Aruba.
- Curaçao.
- New Caledonia.
- Faroe Islands.

The application must distinguish:

1. Sovereign states.
2. Dependent territories.
3. Special administrative regions.
4. Other non-sovereign entities.

Every territory should have its own geographical identity and, when possible, its own economic classification.

Maintain:
- Parent sovereign state.
- Sovereignty status.
- ISO identifiers where available.
- Alternative geographical identifiers when ISO codes are unavailable.

Do not treat territories as independent sovereign countries.

# 8. MAIN APPLICATION INTERFACE

The application should open directly into the global interactive map.

## Top navigation

Include:

- World Economic Atlas branding.
- Global Overview.
- Compare (future functionality).
- About / Methodology.

## Filter panel

Provide independent filter groups:

1. Economic Archetype.
2. Political System.
3. Economic System.
4. Productive Structure.

Users must be able to combine filters.

Include a reset-all-filters action.

Filtering should immediately update geographical highlighting.

## Main map

Include:

- World map.
- Category-based country colors.
- Country and territory borders.
- Hover interactions.
- Country names.
- Selection highlighting.
- Smooth zoom and pan.
- Reset-to-global-view control.
- Category legend.

## Supporting information

Display:

- Number of visible countries and territories.
- Active map layer.
- Active filters.
- Data reference date.

# 9. MAP IMPLEMENTATION

Use MapLibre GL JS.

Use an appropriate GeoJSON or vector geographical boundary dataset.

Requirements:

- Country-level geographical boundaries.
- Territory-level boundaries when available.
- Stable feature identifiers.
- Country selection through geographical features.
- Automatic zoom to selected country.
- Smooth camera transitions.
- Highlighting of selected features.
- Hover information.
- Responsive map sizing.

Do not depend on paid map services for basic functionality.

Use an appropriate map projection and cartographic configuration for global viewing.

At global zoom, prioritize visual clarity.

At regional zoom, ensure geographical boundaries and smaller territories remain accessible.

For territories that cannot be represented clearly at the global scale, consider contextual inset or alternative selection mechanisms.

# 10. COUNTRY DASHBOARD

Selecting a country or territory must:

1. Highlight the geographical entity.
2. Zoom toward it.
3. Open a contextual side panel.
4. Preserve the underlying map.
5. Provide an option to expand into a full-screen country profile.

Use a hybrid dashboard experience: side panel initially, expandable full-screen view.

## Country header

Display:

- Country or territory name.
- Flag.
- Capital or administrative center.
- Continent.
- Subregion.
- Sovereignty status.
- Parent sovereign state when applicable.
- Primary economic archetype.
- Secondary archetypes.

## Classification summary

Display:

- Political regime.
- Institutional structure.
- Economic system.
- Productive structure.

## Main indicators

Display:

- Population.
- Nominal GDP in USD.
- GDP per capita in USD.
- Human Development Index.
- GDP growth rate.

Each indicator must display its reference year and source.

## Economic overview

Include:

- Main economic sectors.
- Main exports.
- Main imports.
- Main economic characteristics.
- External dependencies.
- Relevant structural information.

## Expanded profile

Create dedicated sections:

- Economic Overview.
- Political and Institutional Structure.
- Productive Structure.
- International Trade.
- Demographics.
- Economic Development.
- Historical Context.
- Structural Strengths and Vulnerabilities.

The initial MVP can use concise structured descriptions instead of extensive essays.

# 11. DATA ARCHITECTURE

Separate classification information from quantitative indicators.

Use structured JSON or TypeScript datasets.

## Country entity

Each entity should contain:

- Internal ID.
- ISO2 / ISO3 where available.
- Name.
- Alternative names.
- Flag identifier.
- Sovereignty status.
- Parent sovereign state where applicable.
- Continent.
- Subregion.
- Primary archetype.
- Secondary archetypes.
- Political regime.
- Institutional structure.
- Economic system.
- Productive structure.

## Indicator entity

Store:

- Population.
- Nominal GDP.
- GDP per capita.
- HDI.
- GDP growth.
- Agriculture share of GDP.
- Industry share of GDP.
- Services share of GDP.
- Main exports.
- Main imports.

Every quantitative indicator should support:

- Value.
- Unit.
- Reference year.
- Source.
- Data status.

Do not silently mix statistics from different years.

Use N/A or Data unavailable when information is missing.

Never invent statistical values.

# 12. DATA SOURCES

Prioritize authoritative institutions.

**World Bank**
https://data.worldbank.org/

For:
- Population.
- GDP.
- GDP per capita.
- Sectoral GDP composition.
- Trade.
- Inflation.
- Growth.

**UNDP**
https://hdr.undp.org/data-center

For:
- Human Development Index.
- Development indicators.

**IMF**
https://www.imf.org/en/Data

For:
- Macroeconomic indicators.
- Economic outlook.
- Public finances.

**UNCTAD**
https://unctad.org/statistics

For:
- International trade.
- Foreign investment.
- Economic dependencies.

**V-Dem Institute**
https://www.v-dem.net/

For:
- Political regime indicators.
- Democracy-related classifications.

Clearly distinguish:

- Official statistical data.
- Institutional classifications.
- Analytical classifications created by the project.

Every country classification should have a documented rationale and, when possible, a reference source and review date.

# 13. MVP SCOPE

## P0 — Essential

- Interactive global map.
- Sovereign countries and dependent territories.
- Eleven economic archetypes (ten in v1.0; the eleventh added in v1.1).
- Distinct category colors.
- Country and territory selection.
- Geographical zoom.
- Four independent filter dimensions.
- Country side panel.
- Population.
- Nominal GDP.
- GDP per capita.
- HDI.
- Classification information.
- Source and year labels.
- Responsive desktop and tablet interface.

## P1 — Important

- Expanded country dashboards.
- Productive sector information.
- Export and import information.
- Additional macroeconomic indicators.
- Region and subregion navigation.
- Methodology page.

## P2 — Future

- Country comparison.
- Historical economic charts.
- Trade flow visualization.
- Regional comparisons.
- Economic development timelines.
- Additional thematic map layers.

Prioritize functional completeness over feature quantity.

# 14. QUALITY REQUIREMENTS

The application must:

- Load into a functional global map.
- Have working filters.
- Have working country selection.
- Have functioning dashboards.
- Handle incomplete data gracefully.
- Avoid broken geographical selections.
- Maintain consistent visual design.
- Provide responsive behavior.
- Have appropriate loading and error states.
- Avoid unnecessary layout shifts.
- Avoid console errors.
- Pass TypeScript checks.
- Pass production build.

Do not claim functionality is complete without testing it.

# 15. IMPLEMENTATION WORKFLOW

Before implementation:

1. Inspect the reference website.
2. Inspect the repository.
3. Evaluate the available geographical datasets.
4. Define the application architecture.
5. Define the initial data schemas.
6. Establish the design system.

Then implement incrementally.

Do not stop after building a static mockup.

The result must be a functional application.

Test each major milestone before continuing.

Use Git checkpoints before substantial changes.

# 16. DOCUMENTATION

Maintain:

- README.md.
- AGENTS.md.
- docs/MASTER_SPEC.md.
- docs/TAXONOMY.md.
- docs/DATA_SCHEMA.md.
- docs/DATA_SOURCES.md.
- docs/DESIGN_GUIDELINES.md.
- docs/DEVELOPMENT_LOG.md.
- docs/TECHNICAL_DECISIONS.md.

Documentation must reflect actual implementation.

# 17. FINAL DELIVERABLES

Provide:

- Complete source code.
- Organized project structure.
- Working local application.
- README with setup instructions.
- Dependency documentation.
- Data schema documentation.
- Classification methodology.
- Data source references.
- Local development instructions.
- Vercel deployment instructions.

# 18. FINAL CREATIVE DIRECTION

Think of this project as a combination of an interactive geopolitical atlas and a modern economic research platform.

A user should be able to move from Brazil to China, from China to Mongolia, and from Mongolia to Kazakhstan, immediately discovering meaningful differences in political institutions, economic systems, productive structures and development indicators.

The experience should encourage curiosity, geographical exploration and economic understanding.

Build a serious, elegant and functional World Economic Atlas.