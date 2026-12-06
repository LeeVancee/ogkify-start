import { useQuery } from "@tanstack/solid-query";
import { createFileRoute, Outlet } from "@tanstack/solid-router";

import { ProductFilters } from "@/components/shop/product/product-filters";
import { shopCategoriesQueryOptions } from "@/lib/shop/query-options";

export const Route = createFileRoute("/(shop)/products")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(shopCategoriesQueryOptions()),
  component: RouteComponent,
});

function RouteComponent() {
  const categoriesQuery = useQuery(() => shopCategoriesQueryOptions());

  return (
    <div class="shop-shell py-12 sm:py-16">
      <div class="flex gap-10 lg:gap-14">
        <aside class="hidden w-48 shrink-0 self-start sm:sticky sm:top-28 sm:block lg:w-56">
          <ProductFilters categories={categoriesQuery.data} />
        </aside>

        <div class="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
