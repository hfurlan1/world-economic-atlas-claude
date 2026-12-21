import { Flag as FlagIcon } from "lucide-react";

type FlagProps = { code: string | null; name: string };

/**
 * Flag image from public/flags (copied from the flag-icons package at build
 * time). Entities without a flag code get a neutral placeholder.
 */
export function Flag({ code, name }: FlagProps) {
  const frame = "h-[30px] w-10 shrink-0 overflow-hidden rounded-[2px] border border-line-strong";
  if (!code) {
    return (
      <span className={`${frame} flex items-center justify-center bg-surface-raised`} title="No flag shown">
        <FlagIcon className="h-3.5 w-3.5 text-ink-faint" strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }
  // A plain <img> is enough for small static SVGs; next/image adds nothing here.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${code}.svg`} alt={`Flag of ${name}`} className={`${frame} object-cover`} />;
}
