import { Globe2 } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";

/**
 * Home page: the application opens directly into the world map.
 * Phase 0 shows a placeholder where the MapLibre map will be mounted.
 */
export default function HomePage() {
  return (
    <div className="relative flex h-full flex-col">
      <TopNav />
      <main className="relative flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <Globe2 className="h-10 w-10 text-ink-faint" strokeWidth={1.2} />
          <p className="font-serif text-2xl text-ink">
            The map is the interface.
          </p>
          <p className="max-w-sm text-sm text-ink-muted">
            The interactive world map will appear here in the next phase.
          </p>
        </div>
      </main>
    </div>
  );
}
