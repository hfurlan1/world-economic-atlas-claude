import type { Metadata } from "next";
import { Suspense } from "react";
import { TopNav } from "@/components/layout/TopNav";
import { CountryProfile } from "@/components/profile/CountryProfile";
import { ProfileNav } from "@/components/profile/ProfileNav";
import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { getAllEntities, getProfile } from "@/lib/data/atlasData";

/** Every entity of the atlas gets a pre-rendered profile page at build time. */
export function generateStaticParams() {
  return getAllEntities().map((entity) => ({ id: entity.id }));
}

export async function generateMetadata({ params }: PageProps<"/country/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = getProfile(id);
  return { title: profile ? `${profile.entity.name} — World Economic Atlas` : "Not found — World Economic Atlas" };
}

/**
 * Full-screen country or territory profile.
 *
 * The shell (navigation and table of contents) is the same for every country;
 * only the content inside <Suspense> depends on the URL. Next.js can then
 * prefetch the shell once and reuse it for every profile link, so opening a
 * profile is instant and the content streams in (Next.js "instant navigations").
 * Every profile is also pre-rendered at build time, so a direct visit gets the
 * complete page at once. Trade-off: an unknown id shows the not-found page
 * (marked noindex), but its HTTP status can be 200 when streaming has already
 * begun (TD-021).
 */
export default function CountryProfilePage({ params }: PageProps<"/country/[id]">) {
  return (
    <div className="flex h-full flex-col">
      <TopNav />
      <main id="main" className="flex-1 overflow-y-auto" data-testid="country-profile">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-10 lg:grid-cols-[180px_minmax(0,1fr)] lg:px-10">
          <aside className="order-last lg:order-first">
            <ProfileNav />
          </aside>
          <article className="min-w-0">
            <Suspense fallback={<ProfileSkeleton />}>
              <CountryProfile params={params} />
            </Suspense>
          </article>
        </div>
      </main>
    </div>
  );
}
