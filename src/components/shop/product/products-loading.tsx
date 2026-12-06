import { Skeleton } from "@/components/ui/skeleton";

export function ProductsLoading() {
  return (
    <div class="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-3 lg:gap-8">
      {Array.from({ length: 8 }).map(() => (
        <div>
          <Skeleton class="mb-3 aspect-3/4 w-full rounded-md" />
          <Skeleton class="mb-1 h-3 w-1/3 rounded-full" />
          <Skeleton class="h-4 w-3/4 rounded-md" />
          <Skeleton class="mt-1 h-4 w-1/4 rounded-md" />
        </div>
      ))}
    </div>
  );
}
