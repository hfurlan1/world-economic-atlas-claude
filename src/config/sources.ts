/**
 * Every source the atlas cites, referenced by id from the data files.
 * Details and update procedures: docs/DATA_SOURCES.md.
 */

export type SourceKind = "official-statistics" | "institutional-classification" | "project-analysis";

export type Source = {
  id: string;
  name: string;
  /** Short label shown next to values, e.g. "V-Dem v16". */
  shortName: string;
  kind: SourceKind;
  url: string;
};

export const SOURCES = {
  vdem: {
    id: "vdem",
    name: "V-Dem Institute — Varieties of Democracy dataset v16, Regimes of the World (v2x_regime)",
    shortName: "V-Dem v16",
    kind: "institutional-classification",
    url: "https://www.v-dem.net/data/the-v-dem-dataset/",
  },
  "cia-factbook": {
    id: "cia-factbook",
    name: "CIA World Factbook (public domain), government type and capital",
    shortName: "CIA World Factbook",
    kind: "institutional-classification",
    url: "https://www.cia.gov/the-world-factbook/",
  },
  "un-m49": {
    id: "un-m49",
    name: "United Nations Statistics Division — Standard country or area codes (M49)",
    shortName: "UN M49",
    kind: "official-statistics",
    url: "https://unstats.un.org/unsd/methodology/m49/",
  },
  "atlas-analysis": {
    id: "atlas-analysis",
    name: "World Economic Atlas — analytical classification (project methodology)",
    shortName: "Atlas analysis",
    kind: "project-analysis",
    url: "/about",
  },
} as const satisfies Record<string, Source>;

export type KnownSourceId = keyof typeof SOURCES;

export function getSource(id: string | null): Source | undefined {
  return id && id in SOURCES ? SOURCES[id as KnownSourceId] : undefined;
}
