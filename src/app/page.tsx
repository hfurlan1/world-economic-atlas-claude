import { AtlasExplorer } from "@/components/atlas/AtlasExplorer";
import { TopNav } from "@/components/layout/TopNav";

/** Home page: the application opens directly into the interactive world map. */
export default function HomePage() {
  return (
    <div className="flex h-full flex-col">
      <TopNav />
      <main id="main" className="relative flex-1">
        <AtlasExplorer />
      </main>
    </div>
  );
}
