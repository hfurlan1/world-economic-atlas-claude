import { Globe2, Minus, Plus, type LucideIcon } from "lucide-react";

type MapControlsProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
};

function ControlButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
    >
      <Icon className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
}

/** Zoom and reset-to-global-view buttons, floating at the bottom right of the map. */
export function MapControls({ onZoomIn, onZoomOut, onReset }: MapControlsProps) {
  return (
    <div className="pointer-events-auto absolute right-4 bottom-10 flex flex-col divide-y divide-line overflow-hidden rounded-md border border-line bg-surface/90 backdrop-blur-md">
      <ControlButton icon={Plus} label="Zoom in" onClick={onZoomIn} />
      <ControlButton icon={Minus} label="Zoom out" onClick={onZoomOut} />
      <ControlButton icon={Globe2} label="Reset to global view" onClick={onReset} />
    </div>
  );
}
