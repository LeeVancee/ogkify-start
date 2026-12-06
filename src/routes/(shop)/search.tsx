import ArrowRight from "@lucide/solid/icons/arrow-right";
import Search from "@lucide/solid/icons/search";
import X from "@lucide/solid/icons/x";
import { useQuery } from "@tanstack/solid-query";
import { createFileRoute, Link, useRouter } from "@tanstack/solid-router";
import { createSignal, For, Loading } from "solid-js";
import { z } from "zod";

import ProductCard from "@/components/shop/product/product-card";
import { ShopSearchPending } from "@/components/shop/shop-pending";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import {
  shopCategoriesQueryOptions,
  shopSearchResultsQueryOptions,
} from "@/lib/shop/query-options";

export const Route = createFileRoute("/(shop)/search")({
  validateSearch: z.object({ q: z.string().trim().max(200).optional() }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(shopCategoriesQueryOptions());
    if (deps.q)
      void context.queryClient.prefetchQuery(
        shopSearchResultsQueryOptions(deps.q),
      );
  },
  component: SearchPage,
});
function SearchPage() {
  const qRoute = Route.useSearch();
  return (
    <For each={[qRoute().q ?? ""]}>
      {(query) => <SearchContent query={query} />}
    </For>
  );
}
function SearchContent(props: { query: string }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [input, setInput] = createSignal(props.query);
  const categoriesQuery = useQuery(() => shopCategoriesQueryOptions());
  return (
    <div class="shop-shell pb-10 pt-14 sm:pt-20">
      <p class="mb-4 text-[10px] tracking-[0.16em] text-muted-foreground">
        FIND YOUR NEXT FAVOURITE
      </p>
      <h1 class="text-4xl font-medium tracking-tight sm:text-5xl">
        {locale() === "en"
          ? "What catches your eye?"
          : locale() === "zh-CN"
            ? "在找哪一件喜欢？"
            : "在找哪一件喜歡？"}
      </h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void router.navigate({
            to: "/search",
            search: { q: input().trim() || undefined },
          });
        }}
        class="mt-9 flex items-center gap-3 border-b border-foreground pb-3"
      >
        <Search
          class="size-5 shrink-0 text-muted-foreground"
          strokeWidth={1.5}
        />
        <Input
          autofocus
          name="q"
          type="search"
          maxlength={200}
          value={input()}
          onInput={(e) => setInput(e.target.value)}
          placeholder={t("shop.searchPage.placeholder")}
          aria-label={t("shop.searchPage.placeholder")}
          class="h-12 min-w-0 flex-1 border-0 bg-transparent text-base! shadow-none focus-visible:ring-0"
        />
        {input() && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("shop.searchPage.clear")}
            onClick={() => {
              setInput("");
              void router.navigate({ to: "/search", search: {} });
            }}
          >
            <X class="size-4" />
          </Button>
        )}
        <Button
          type="submit"
          aria-label={t("shop.header.search")}
          class="h-11 gap-6 px-5"
        >
          <span class="hidden sm:block">{t("shop.header.search")}</span>
          <ArrowRight class="size-4" />
        </Button>
      </form>
      {!props.query ? (
        <div class="mt-10">
          <p class="mb-5 text-xs text-muted-foreground">
            {t("shop.home.shopByCategory")}
          </p>
          <div class="flex flex-wrap gap-3">
            {categoriesQuery.data.map((category) => (
              <Link
                to="/products"
                search={{ category: category.name }}
                class="flex items-center gap-6 border border-border px-5 py-3 text-sm transition-colors hover:border-foreground"
              >
                {category.name}
                <ArrowRight class="size-3" />
              </Link>
            ))}
          </div>
          <p class="py-24 text-sm text-muted-foreground">
            {t("shop.searchPage.emptyPrompt")}
          </p>
        </div>
      ) : (
        <Loading fallback={<ShopSearchPending />}>
          <SearchResults query={props.query} />
        </Loading>
      )}
    </div>
  );
}
function SearchResults(props: { query: string }) {
  const { t } = useI18n();
  const productsQuery = useQuery(() =>
    shopSearchResultsQueryOptions(props.query),
  );
  return (
    <section class="pt-10">
      <div class="mb-8 flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg">
          {t("shop.searchPage.resultsFor")} “{props.query}”
        </h2>
        <p class="text-xs text-muted-foreground">
          {t(
            productsQuery.data.length === 1
              ? "shop.searchPage.productCount_one"
              : "shop.searchPage.productCount_other",
            { count: productsQuery.data.length },
          )}
        </p>
      </div>
      {productsQuery.data.length ? (
        <div class="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {productsQuery.data.map((product) => (
            <ProductCard product={product} />
          ))}
        </div>
      ) : (
        <div class="border-y border-border py-20">
          <p class="text-xl">
            {t("shop.searchPage.noResults", { query: props.query })}
          </p>
          <p class="mt-3 text-sm text-muted-foreground">
            {t("shop.searchPage.noResultsHint")}
          </p>
          <Link
            to="/products"
            class="mt-8 inline-flex items-center gap-6 text-sm transition-colors hover:text-muted-foreground"
          >
            {t("shop.home.shopAll")}
            <ArrowRight class="size-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
