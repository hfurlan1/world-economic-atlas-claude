/**
 * Vocabularies of the three independent classification dimensions
 * (MASTER_SPEC §6): political system, economic system, productive structure.
 *
 * Each list is the complete set of allowed values. Data files may only use
 * these ids; `npm run data:check` enforces it.
 */

export type DimensionOption<Id extends string> = {
  id: Id;
  label: string;
  description: string;
};

function options<const Id extends string>(list: DimensionOption<Id>[]) {
  return {
    ids: list.map((option) => option.id) as Id[],
    list,
    byId: Object.fromEntries(list.map((option) => [option.id, option])) as Record<Id, DimensionOption<Id>>,
  };
}

/* ── A. Political system ─────────────────────────────────────────────── */

/**
 * Regime type follows V-Dem's "Regimes of the World" (RoW) measure, which
 * describes how the regime actually operates — not what the constitution says.
 */
export const REGIME_TYPES = options([
  {
    id: "liberal-democracy",
    label: "Liberal democracy",
    description: "Free and fair multiparty elections, plus strong rule of law, judicial constraints on the executive and protected civil liberties (V-Dem RoW 3).",
  },
  {
    id: "electoral-democracy",
    label: "Electoral democracy",
    description: "Free and fair multiparty elections and basic freedoms, but liberal components are not fully met (V-Dem RoW 2).",
  },
  {
    id: "electoral-autocracy",
    label: "Electoral autocracy",
    description: "Multiparty elections for the executive exist, but fall short of being free and fair (V-Dem RoW 1).",
  },
  {
    id: "closed-autocracy",
    label: "Closed autocracy",
    description: "No multiparty elections for the chief executive (V-Dem RoW 0).",
  },
  {
    id: "not-applicable",
    label: "Not applicable",
    description: "Non-sovereign entity; the national regime classification applies to its sovereign state.",
  },
  { id: "no-data", label: "Data unavailable", description: "Not covered by the source dataset." },
]);
export type RegimeTypeId = (typeof REGIME_TYPES.ids)[number];

/** Additional tags describing who holds power. Independent of regime type. */
export const REGIME_FORMS = options([
  { id: "one-party", label: "One-party state", description: "A single party holds a constitutionally or practically guaranteed monopoly on power." },
  { id: "military-led", label: "Military-led government", description: "The armed forces hold executive power." },
  { id: "ruling-monarchy", label: "Ruling monarchy", description: "A hereditary or elective monarch holds substantial executive power." },
]);
export type RegimeFormId = (typeof REGIME_FORMS.ids)[number];

/** Constitutional (formal) structure of the state. */
export const INSTITUTIONAL_STRUCTURES = options([
  { id: "presidential-republic", label: "Presidential republic", description: "An elected president is both head of state and head of government." },
  { id: "parliamentary-republic", label: "Parliamentary republic", description: "The government depends on parliament; the head of state is a largely ceremonial president." },
  { id: "semi-presidential-republic", label: "Semi-presidential republic", description: "Executive power is shared between a directly elected president and a prime minister accountable to parliament." },
  { id: "constitutional-monarchy", label: "Constitutional monarchy", description: "A monarch is head of state with powers limited by a constitution; government is usually parliamentary." },
  { id: "absolute-monarchy", label: "Absolute monarchy", description: "The monarch holds supreme executive, legislative and judicial authority." },
  { id: "one-party-socialist-republic", label: "One-party socialist republic", description: "Constitution assigns the leading role in state and society to a communist party." },
  { id: "theocratic-system", label: "Theocratic system", description: "Religious authorities hold supreme constitutional power." },
  { id: "provisional-arrangement", label: "Provisional or transitional arrangement", description: "The constitutional order is suspended, contested or in transition." },
  { id: "other-structure", label: "Other documented structure", description: "A documented structure outside the categories above (e.g. a directorial or federal monarchic system)." },
  { id: "non-sovereign-government", label: "Non-sovereign government", description: "Self-government within, or administration by, a sovereign state." },
  { id: "no-data", label: "Data unavailable", description: "No documented structure in the source." },
]);
export type InstitutionalStructureId = (typeof INSTITUTIONAL_STRUCTURES.ids)[number];

/* ── B. Economic system ──────────────────────────────────────────────── */

export const ECONOMIC_SYSTEMS = options([
  { id: "liberal-market", label: "Liberal market capitalism", description: "Markets coordinate most economic activity; limited state ownership and light regulation." },
  { id: "mixed-market", label: "Mixed market economy", description: "Market economy with a substantial role for public enterprises, regulation and public services." },
  { id: "social-market", label: "Social market economy", description: "Market economy combined with extensive social insurance, coordinated wage bargaining and a large welfare state." },
  { id: "state-capitalism", label: "State capitalism", description: "Markets operate, but the state owns or directs leading firms and steers investment and credit." },
  { id: "market-socialism", label: "Market socialism", description: "Socialist state ownership of key sectors combined with extensive market mechanisms." },
  { id: "state-socialism", label: "State socialism", description: "Predominant state ownership and central planning." },
  { id: "rentier-state", label: "Rentier state economy", description: "The state captures natural-resource rents and distributes them through public spending and employment." },
  { id: "hybrid-other", label: "Other documented hybrid", description: "A documented arrangement not captured by the categories above (e.g. a conflict-fragmented economy)." },
]);
export type EconomicSystemId = (typeof ECONOMIC_SYSTEMS.ids)[number];

/* ── C. Productive structure (multiple values allowed) ───────────────── */

export const PRODUCTIVE_STRUCTURES = options([
  { id: "agricultural", label: "Agricultural", description: "Agriculture, livestock, forestry or fishing are a major share of output, employment or exports." },
  { id: "industrial", label: "Industrial", description: "Manufacturing and construction are a major share of output or exports." },
  { id: "extractive", label: "Extractive", description: "Oil, gas or mining are a major share of output or exports." },
  { id: "financial", label: "Financial", description: "Financial and related business services are a defining sector." },
  { id: "tourism", label: "Tourism", description: "International tourism is a defining sector." },
  { id: "technology", label: "Technology", description: "Technology-intensive goods or services are a defining sector." },
  { id: "services", label: "Service-based", description: "Services dominate output and employment." },
  { id: "diversified", label: "Diversified", description: "No single sector dominates; a broad productive base." },
]);
export type ProductiveStructureId = (typeof PRODUCTIVE_STRUCTURES.ids)[number];
