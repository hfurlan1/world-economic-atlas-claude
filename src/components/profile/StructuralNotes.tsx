import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { getIndicatorDefinition } from "@/config/indicators";
import { getSource } from "@/config/sources";
import type { StructuralNoteKind } from "@/config/structuralNotes";
import { formatIndicatorValue } from "@/lib/format/indicators";
import type { StructuralNote } from "@/lib/profile/structuralNotes";

const KIND_LABELS: Record<StructuralNoteKind, string> = {
  strength: "Strengths",
  vulnerability: "Vulnerabilities",
};

function NoteEvidence({ note }: { note: StructuralNote }) {
  const { rule } = note;
  const definition = getIndicatorDefinition(note.indicator);
  const format = (value: number) => formatIndicatorValue(value, definition.format);
  // Thresholds are levels, not changes: no "+" sign.
  const formatThreshold = (value: number) =>
    formatIndicatorValue(value, definition.format === "percent-change" ? "percent-share" : definition.format);
  const sources = note.sources.map((id) => getSource(id)?.shortName ?? id).join(", ");

  let measured: string;
  let threshold: string;
  if (rule.comparison === "each-below") {
    measured = `Largest group: ${definition.shortLabel.toLowerCase()} ${format(note.value)} of ${definition.unit.replace(/^% of /, "")}`;
    threshold = `every group below\u00a0${formatThreshold(rule.threshold)}`;
  } else {
    const names = rule.indicators.map((id) => getIndicatorDefinition(id).shortLabel.toLowerCase()).join(" + ");
    measured = `${names.charAt(0).toUpperCase()}${names.slice(1)}: ${format(note.value)}${definition.format === "percent-share" ? ` of ${definition.unit.replace(/^% of /, "")}` : ""}`;
    threshold = `${rule.comparison === "at-least" ? "≥" : "<"}\u00a0${formatThreshold(rule.threshold)}${rule.thresholdSource ? ` (${rule.thresholdSource})` : ""}`;
  }
  return (
    <p className="tabular mt-1.5 text-[11px] leading-snug text-ink-faint">
      {measured} · {note.year} · {sources} · threshold {threshold}
    </p>
  );
}

function NoteColumn({ kind, notes }: { kind: StructuralNoteKind; notes: StructuralNote[] }) {
  const Icon = kind === "strength" ? CircleCheck : CircleAlert;
  return (
    <div data-testid={`notes-${kind}`}>
      <h3 className="mb-3 flex items-center gap-2 text-[10px] tracking-widest text-ink-faint uppercase">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        {KIND_LABELS[kind]}
      </h3>
      {notes.length === 0 ? (
        <p className="text-sm text-ink-faint italic">No indicator crosses a {kind} threshold.</p>
      ) : (
        <ul className="space-y-4">
          {notes.map((note) => (
            <li key={note.rule.id} data-note={note.rule.id}>
              <p className="text-sm text-ink">{note.rule.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{note.rule.explanation}</p>
              <NoteEvidence note={note} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Strengths and vulnerabilities generated from indicator thresholds (src/config/structuralNotes.ts). */
export function StructuralNotes({ notes }: { notes: StructuralNote[] }) {
  return (
    <>
      <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
        <NoteColumn kind="strength" notes={notes.filter((note) => note.rule.kind === "strength")} />
        <NoteColumn kind="vulnerability" notes={notes.filter((note) => note.rule.kind === "vulnerability")} />
      </div>
      <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-ink-faint">
        Generated automatically from sourced indicators and fixed thresholds — they flag notable features, they do not
        grade the economy. Missing data never produces a note, so an empty list can also mean missing data. See the{" "}
        <Link href="/about#structural-notes" className="text-ink-muted underline decoration-line-strong underline-offset-2 hover:decoration-accent">
          methodology
        </Link>{" "}
        for every rule.
      </p>
    </>
  );
}
