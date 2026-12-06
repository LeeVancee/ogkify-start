import { Skeleton } from "@/components/ui/skeleton";

export function ProductInfoLoading() {
  return (
    <div
      class="shop-shell py-8 sm:py-12"
      aria-busy="true"
      aria-label="Loading product"
    >
      <Skeleton class="mb-8 h-5 w-32 rounded-md" />

      <div class="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <Skeleton class="aspect-square w-full rounded-xl" />

        <div class="flex flex-col">
          <Skeleton class="mb-2 h-3 w-16 rounded-full" />
          <div class="space-y-2">
            <Skeleton class="h-8 w-full max-w-md rounded-md" />
            <Skeleton class="h-8 w-4/5 max-w-sm rounded-md" />
          </div>
          <Skeleton class="mt-3 h-7 w-24 rounded-md" />

          <div class="mt-5 space-y-2">
            <Skeleton class="h-4 w-full max-w-lg rounded-md" />
            <Skeleton class="h-4 w-3/4 max-w-sm rounded-md" />
          </div>

          <div class="mt-6">
            <Skeleton class="mb-3 h-3 w-10 rounded-full" />
            <div class="flex gap-2">
              <Skeleton class="h-10 w-20 rounded-lg" />
              <Skeleton class="h-10 w-20 rounded-lg" />
            </div>
          </div>

          <div class="mt-8 flex items-center gap-4">
            <div class="flex items-center gap-3">
              <Skeleton class="h-9 w-9 rounded-lg" />
              <Skeleton class="h-4 w-8 rounded-md" />
              <Skeleton class="h-9 w-9 rounded-lg" />
            </div>
            <Skeleton class="h-11 flex-1 rounded-xl" />
          </div>
        </div>
      </div>

      <div class="mt-10">
        <div class="flex gap-6 border-b border-border">
          <Skeleton class="h-9 w-16 rounded-none" />
          <Skeleton class="h-9 w-14 rounded-none" />
        </div>
        <div class="space-y-2 pt-5">
          <Skeleton class="h-4 w-full max-w-xl rounded-md" />
          <Skeleton class="h-4 w-2/3 max-w-md rounded-md" />
        </div>
      </div>
    </div>
  );
}
