import Circle from "@lucide/solid/icons/circle";
import { Link, useLocation } from "@tanstack/solid-router";
import { createMemo } from "solid-js";

import { Sidebar } from "@/components/ui/sidebar";
import { useI18n } from "@/lib/i18n";

import { dashboardNav } from "./nav-data";

export function DashboardSidebar() {
  const pathnameRoute = useLocation();
  const { t } = useI18n();

  return (
    <Sidebar class="lg:border-r-0!">
      <div class="shrink-0 p-5 pb-0">
        <div class="flex items-center gap-3">
          <div class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Circle class="size-3.5 fill-current" />
          </div>
          <div class="min-w-0">
            <span class="block truncate text-sm font-semibold tracking-tight">
              {t("dashboard.shell.workspaceTitle")}
            </span>
            <span class="mt-0.5 block text-[11px] text-muted-foreground">
              Admin workspace
            </span>
          </div>
        </div>
      </div>

      <nav
        aria-label={t("dashboard.shell.workspaceTitle")}
        class="min-h-0 flex-1 overflow-y-auto px-3 pt-8 pb-4"
      >
        {dashboardNav.map((group) => (
          <section class="mt-6 p-0 first:mt-0">
            <h2 class="h-5 px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {t(group.labelKey)}
            </h2>
            <div>
              <ul>
                {group.items.map((item) => {
                  const isActive = createMemo(() =>
                    item.href === "/dashboard"
                      ? pathnameRoute().pathname === item.href
                      : pathnameRoute().pathname.startsWith(item.href),
                  );
                  const Icon = item.icon;

                  return (
                    <li>
                      <Link
                        to={item.href}
                        data-active={isActive()}
                        aria-current={isActive() ? "page" : undefined}
                        class="flex items-center gap-2 h-9 rounded-md px-3 text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-none"
                      >
                        <Icon class="size-4" />
                        <span class="text-sm">{t(item.titleKey)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}
      </nav>
    </Sidebar>
  );
}
