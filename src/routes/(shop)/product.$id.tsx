import ChevronLeft from "@lucide/solid/icons/chevron-left";
import { useQuery } from "@tanstack/solid-query";
import { createFileRoute, Link } from "@tanstack/solid-router";

import { ProductGrid } from "@/components/shop/product/product-grid";
import { ProductInfo } from "@/components/shop/product/product-info";
import { ProductInfoLoading } from "@/components/shop/product/product-info-loading";
import { ProductTabs } from "@/components/shop/product/product-tabs";
import { useI18n } from "@/lib/i18n";
import {
  shopProductQueryOptions,
  shopRelatedProductsQueryOptions,
} from "@/lib/shop/query-options";
import { handleAddToCartFormAction } from "@/server/shop/cart";

export const Route = createFileRoute("/(shop)/product/$id")({
  pendingComponent: () => <ProductInfoLoading />,
  component: RouteComponent,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      shopProductQueryOptions(params.id),
    );
  },
});

async function addToCartAdapter(formData: FormData) {
  const result = await handleAddToCartFormAction({ data: formData });
  return {
    success: result.success,
    error: result.error,
    message: result.message,
  };
}

function RouteComponent() {
  const { t } = useI18n();
  const idRoute = Route.useParams();
  const productQuery = useQuery(() => shopProductQueryOptions(idRoute().id));
  const relatedProductsQuery = useQuery(() =>
    shopRelatedProductsQueryOptions(
      productQuery.data.id,
      productQuery.data.categoryId,
    ),
  );

  return (
    <div class="shop-shell py-8 sm:py-12">
      <Link
        to="/products"
        class="mb-8 inline-flex items-center gap-1.5 text-sm text-slate-500 transition-colors hover:text-slate-900"
      >
        <ChevronLeft class="h-4 w-4" /> {t("shop.productDetail.backToProducts")}
      </Link>

      <div class="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductInfo
          product={productQuery.data}
          addToCartAction={addToCartAdapter}
        />
      </div>

      <ProductTabs product={productQuery.data} />

      {relatedProductsQuery.data.length > 0 ? (
        <div class="mt-20 border-t border-slate-100 pt-16">
          <div class="mb-10">
            <p class="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
              {t("shop.productDetail.youMayAlsoLike")}
            </p>
            <h2 class="text-3xl font-light tracking-tight text-slate-900">
              {t("shop.productDetail.relatedProducts")}
            </h2>
          </div>
          <ProductGrid
            products={relatedProductsQuery.data}
            class="xl:grid-cols-4 xl:gap-6"
          />
        </div>
      ) : null}
    </div>
  );
}
