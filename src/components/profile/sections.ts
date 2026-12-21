/** The eight sections of the expanded profile (MASTER_SPEC §10), in reading order. */
export const PROFILE_SECTIONS = [
  { id: "economic-overview", title: "Economic Overview" },
  { id: "political-structure", title: "Political and Institutional Structure" },
  { id: "productive-structure", title: "Productive Structure" },
  { id: "international-trade", title: "International Trade" },
  { id: "demographics", title: "Demographics" },
  { id: "economic-development", title: "Economic Development" },
  { id: "historical-context", title: "Historical Context" },
  { id: "strengths-vulnerabilities", title: "Structural Strengths and Vulnerabilities" },
] as const;

export type ProfileSectionId = (typeof PROFILE_SECTIONS)[number]["id"];

export function sectionTitle(id: ProfileSectionId): string {
  return PROFILE_SECTIONS.find((section) => section.id === id)?.title ?? id;
}
