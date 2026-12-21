import type { Metadata } from "next";
import { TopNav } from "@/components/layout/TopNav";

export const metadata: Metadata = {
  title: "About / Methodology — World Economic Atlas",
};

export default function AboutPage() {
  return (
    <div className="flex h-full flex-col">
      <TopNav />
      <main className="flex-1 overflow-y-auto">
        <article className="mx-auto max-w-2xl px-6 py-16">
          <h1 className="font-serif text-4xl text-ink">About the Atlas</h1>
          <p className="mt-6 leading-relaxed text-ink-muted">
            World Economic Atlas is an interactive educational and analytical
            platform for exploring the world&apos;s political systems, economic
            models, productive structures and development indicators.
          </p>
          <p className="mt-4 leading-relaxed text-ink-muted">
            The full methodology — economic archetypes, classification
            criteria and data sources — will be published here as the data
            layer is built.
          </p>
        </article>
      </main>
    </div>
  );
}
