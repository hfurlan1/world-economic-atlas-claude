/** Placeholder shown for a moment while a profile streams in after a client-side navigation. */
export function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="animate-pulse">
      <div className="h-3 w-24 rounded-sm bg-surface-raised" />
      <div className="mt-6 flex items-center gap-4">
        <div className="h-[30px] w-10 rounded-[2px] bg-surface-raised" />
        <div className="h-9 w-64 rounded-sm bg-surface-raised" />
      </div>
      <div className="mt-4 h-4 w-96 max-w-full rounded-sm bg-surface-raised" />
      <div className="mt-12 space-y-3 border-t border-line pt-10">
        <div className="h-6 w-56 rounded-sm bg-surface-raised" />
        <div className="h-4 w-full rounded-sm bg-surface-raised" />
        <div className="h-4 w-5/6 rounded-sm bg-surface-raised" />
      </div>
    </div>
  );
}
