import Menu from "@lucide/solid/icons/menu";
import Search from "@lucide/solid/icons/search";
import ShoppingBag from "@lucide/solid/icons/shopping-bag";
import X from "@lucide/solid/icons/x";
import { useQuery } from "@tanstack/solid-query";
import { Link, useLocation } from "@tanstack/solid-router";
import { createSignal } from "solid-js";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { CartSheet } from "@/components/shop/cart-sheet";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { shopCartQueryOptions } from "@/lib/shop/query-options";
import { cn } from "@/lib/utils";

import { DropDown } from "../DropDown";

export default function Header() {
  const location = useLocation();
  const pathname = () => location().pathname;
  const { t } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = createSignal(false);
  const [isCartOpen, setIsCartOpen] = createSignal(false);
  const cartDataQuery = useQuery(() => shopCartQueryOptions());
  const navigation = [
    { labelKey: "shop.header.allProducts", href: "/products", search: {} },
    {
      labelKey: "shop.home.newArrivals",
      href: "/products",
      search: { sort: "newest" },
    },
    {
      labelKey: "shop.footer.featured",
      href: "/products",
      search: { featured: true },
    },
  ] as const;
  return (
    <>
      <header class="sticky top-0 z-40 border-b border-border bg-background">
        <div class="shop-shell">
          <div class="flex h-20 items-center justify-between gap-5">
            <div class="flex items-center gap-3 sm:gap-12">
              <Button
                variant="ghost"
                size="icon"
                class="-ml-2 sm:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen())}
                aria-label={t("shop.header.toggleMenu")}
                aria-expanded={isMenuOpen() ? "true" : "false"}
              >
                {isMenuOpen() ? <X class="size-5" /> : <Menu class="size-5" />}
              </Button>
              <Link to="/" class="store-wordmark" aria-label="OGKIFY 首頁">
                ogkify
              </Link>
              <nav
                aria-label={t("shop.footer.shop")}
                class="hidden items-center gap-7 sm:flex"
              >
                {navigation.map((item, index) => (
                  <Link
                    to={item.href}
                    search={item.search}
                    class={cn(
                      "py-3 text-[13px] transition-colors hover:text-foreground",
                      pathname() === item.href && index === 0
                        ? "text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {t(item.labelKey)}
                  </Link>
                ))}
              </nav>
            </div>
            <div class="flex items-center gap-1 sm:gap-3">
              <div class="hidden lg:block">
                <LanguageSwitcher shop />
              </div>
              <Link
                to="/search"
                search={{}}
                class="flex size-9 items-center justify-center transition-colors hover:bg-muted"
                aria-label={t("shop.header.search")}
              >
                <Search class="size-[19px]" strokeWidth={1.5} />
              </Link>
              <DropDown />
              <Button
                variant="ghost"
                class="gap-2 px-2"
                onClick={() => setIsCartOpen(true)}
                aria-label={t("shop.header.cart")}
                aria-expanded={isCartOpen() ? "true" : "false"}
              >
                <ShoppingBag class="size-[19px]" strokeWidth={1.5} />
                <span class="text-xs tabular-nums">
                  ({cartDataQuery.data.totalItems})
                </span>
              </Button>
            </div>
          </div>
          {isMenuOpen() && (
            <nav class="space-y-1 border-t border-border py-4 sm:hidden">
              {navigation.map((item) => (
                <Link
                  to={item.href}
                  search={item.search}
                  onClick={() => setIsMenuOpen(false)}
                  class="block px-2 py-3 text-sm hover:bg-muted"
                >
                  {t(item.labelKey)}
                </Link>
              ))}
              <LanguageSwitcher shop />
            </nav>
          )}
        </div>
      </header>
      <CartSheet
        cartData={cartDataQuery.data}
        isLoading={false}
        isError={false}
        open={isCartOpen()}
        onOpenChange={setIsCartOpen}
      />
    </>
  );
}
