import Search from "@lucide/solid/icons/search";
import { Link, useLocation } from "@tanstack/solid-router";
import { createMemo } from "solid-js";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useI18n } from "@/lib/i18n";

import { dashboardNav } from "./nav-data";
import { DashboardUserDropdown } from "./user-dropdown";

function currentTitleKey(pathname: string) {
  for (const group of dashboardNav) {
    for (const item of group.items) {
      if (item.href === "/dashboard" && pathname === item.href) {
        return item.titleKey;
      }
      if (item.href !== "/dashboard" && pathname.startsWith(item.href)) {
        return item.titleKey;
      }
    }
  }
  return "dashboard.nav.dashboard";
}

export function DashboardHeader() {
  const pathnameRoute = useLocation();
  const { t } = useI18n();
  const title = createMemo(() => t(currentTitleKey(pathnameRoute().pathname)));

  return (
    <header class="sticky top-0 z-10 flex w-full items-center gap-2 border-b border-border/60 bg-card/95 px-3 py-3 backdrop-blur sm:gap-3 sm:px-7">
      <SidebarTrigger class="-ml-1 sm:-ml-2" />

      <div class="min-w-0 flex-1">
        <div class="truncate text-sm font-semibold tracking-tight">
          {title()}
        </div>
        <div class="mt-0.5 hidden truncate text-[11px] text-muted-foreground sm:block">
          <Link to="/dashboard" class="hover:text-foreground">
            {t("dashboard.nav.dashboard")}
          </Link>
          {pathnameRoute().pathname !== "/dashboard" ? ` / ${title()}` : ""}
        </div>
      </div>

      <div class="relative hidden w-full max-w-xs md:block">
        <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("dashboard.shell.searchPlaceholder")}
          class="h-9 border-border/70 bg-background/60 pl-9 shadow-none placeholder:text-muted-foreground/70"
        />
      </div>

      <div class="flex items-center gap-1">
        <LanguageSwitcher dashboard />
        <DashboardUserDropdown />
      </div>
    </header>
  );
}
