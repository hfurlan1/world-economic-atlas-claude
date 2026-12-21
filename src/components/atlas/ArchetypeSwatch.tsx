import { ARCHETYPES, UNCLASSIFIED, type PrimaryArchetype } from "@/config/taxonomy";

/** Small color square identifying an archetype. Always shown next to the archetype's name. */
export function ArchetypeSwatch({ archetype }: { archetype: PrimaryArchetype }) {
  const isUnclassified = archetype === UNCLASSIFIED;
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] ${isUnclassified ? "border border-line-strong bg-land" : ""}`}
      style={isUnclassified ? undefined : { backgroundColor: ARCHETYPES[archetype].color }}
    />
  );
}
