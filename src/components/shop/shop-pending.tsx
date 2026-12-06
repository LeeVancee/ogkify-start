function SkeletonBlock(props: { class: string }) {
  return <div class={`animate-pulse rounded-xl bg-slate-100 ${props.class}`} />;
}

export function ShopSearchPending() {
  return (
    <>
      <div class="mt-10 mb-6 flex items-end justify-between border-b border-slate-100 pb-4">
        <div class="space-y-3">
          <SkeletonBlock class="h-6 w-52 rounded-full" />
          <SkeletonBlock class="h-4 w-24 rounded-full" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4 lg:gap-8">
        {Array.from({ length: 8 }).map(() => (
          <div class="space-y-3">
            <SkeletonBlock class="aspect-3/4 w-full" />
            <SkeletonBlock class="h-4 w-3/4 rounded-full" />
            <SkeletonBlock class="h-4 w-1/3 rounded-full" />
          </div>
        ))}
      </div>
    </>
  );
}

export function ShopProfilePending() {
  return (
    <div class="container mx-auto max-w-4xl px-4 py-10">
      <SkeletonBlock class="mb-8 h-10 w-48" />
      <div class="mb-8 flex gap-3">
        <SkeletonBlock class="h-10 w-32 rounded-xl" />
        <SkeletonBlock class="h-10 w-32 rounded-xl" />
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-6">
        <div class="mb-6 space-y-3">
          <SkeletonBlock class="h-7 w-56" />
          <SkeletonBlock class="h-4 w-72 rounded-full" />
        </div>
        <div class="space-y-6">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
            <SkeletonBlock class="h-24 w-24 rounded-full" />
            <div class="flex-1 space-y-3">
              <SkeletonBlock class="h-4 w-32 rounded-full" />
              <SkeletonBlock class="h-11 w-full rounded-xl" />
            </div>
          </div>
          {Array.from({ length: 2 }).map(() => (
            <div class="space-y-3">
              <SkeletonBlock class="h-4 w-24 rounded-full" />
              <SkeletonBlock class="h-11 w-full rounded-xl" />
              <SkeletonBlock class="h-4 w-64 rounded-full" />
            </div>
          ))}
          <div class="flex justify-end pt-4">
            <SkeletonBlock class="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
