import ArrowRight from "@lucide/solid/icons/arrow-right";
import Box from "@lucide/solid/icons/box";
import CalendarDays from "@lucide/solid/icons/calendar-days";
import Download from "@lucide/solid/icons/download";
import Grid3X3 from "@lucide/solid/icons/grid-3x3";
import Palette from "@lucide/solid/icons/palette";
import Ruler from "@lucide/solid/icons/ruler";
import Star from "@lucide/solid/icons/star";
import { Link } from "@tanstack/solid-router";
import { createMemo } from "solid-js";

import { DashboardPageShell } from "@/components/dashboard/layout/page-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DashboardOverviewData } from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";

import { RevenueChart } from "./revenue-chart";
import { RevenueStat } from "./revenue-stat";
import { SignalRow } from "./signal-row";
import { StatusBadge } from "./status-badge";

interface DashboardOverviewProps {
  data: DashboardOverviewData;
}

export function DashboardOverview(props: DashboardOverviewProps) {
  const { t } = useI18n();
  const completionRate = createMemo(() =>
    props.data.completedOrders + props.data.pendingOrders === 0
      ? 0
      : Math.round(
          (props.data.completedOrders /
            (props.data.completedOrders + props.data.pendingOrders)) *
            100,
        ),
  );

  const summaryCards = createMemo(() => [
    {
      label: t("dashboard.overview.products"),
      value: props.data.productsCount,
      detail: `${props.data.featuredProducts} featured`,
      icon: Box,
    },
    {
      label: t("dashboard.overview.categories"),
      value: props.data.categoriesCount,
      detail: `${props.data.colorsCount} colors`,
      icon: Grid3X3,
    },
    {
      label: t("dashboard.overview.editions"),
      value: props.data.editionsCount,
      detail: `${props.data.pendingOrders} pending`,
      icon: Ruler,
    },
    {
      label: t("dashboard.overview.featured"),
      value: props.data.featuredProducts,
      detail: `${props.data.completedOrders} completed`,
      icon: Star,
    },
  ]);

  const catalogHealth = createMemo(() => [
    {
      label: t("dashboard.overview.products"),
      value: props.data.productsCount,
      accent: "bg-slate-900",
    },
    {
      label: t("dashboard.overview.categories"),
      value: props.data.categoriesCount,
      accent: "bg-slate-500",
    },
    {
      label: t("dashboard.overview.colors"),
      value: props.data.colorsCount,
      accent: "bg-slate-400",
    },
    {
      label: t("dashboard.overview.editions"),
      value: props.data.editionsCount,
      accent: "bg-slate-300",
    },
  ]);

  const maxCatalogValue = createMemo(() =>
    Math.max(...catalogHealth().map((item) => item.value), 1),
  );
  const revenueChartData = createMemo(() =>
    props.data.recentOrders
      .slice()
      .reverse()
      .map((order) => ({
        date: order.createdAt,
        order: order.orderNumber,
        revenue: order.amount,
      })),
  );

  return (
    <DashboardOverviewContent
      t={t}
      data={props.data}
      completionRate={completionRate()}
      summaryCards={summaryCards()}
      catalogHealth={catalogHealth()}
      maxCatalogValue={maxCatalogValue()}
      revenueChartData={revenueChartData()}
    />
  );
}

function DashboardOverviewContent(props: {
  t: ReturnType<typeof useI18n>["t"];
  data: DashboardOverviewData;
  completionRate: number;
  summaryCards: Array<{
    label: string;
    value: number;
    detail: string;
    icon: typeof Box;
  }>;
  catalogHealth: Array<{ label: string; value: number; accent: string }>;
  maxCatalogValue: number;
  revenueChartData: Array<{
    date: string;
    order: string;
    revenue: number;
  }>;
}) {
  return (
    <DashboardPageShell
      title={props.t("dashboard.nav.dashboard")}
      action={
        <div class="flex flex-wrap items-center gap-2">
          <Button variant="outline" class="h-10 gap-2 bg-card">
            <CalendarDays class="size-4" />
            2026-05-01 - 2026-05-29
          </Button>
          <Button class="h-10 gap-2">
            <Download class="size-4" />
            Export
          </Button>
        </div>
      }
    >
      <div class="space-y-5">
        <section class="grid gap-5 xl:grid-cols-12">
          <Card class="border-border/70 xl:col-span-7">
            <CardHeader class="flex flex-row items-start justify-between gap-4">
              <CardTitle>{props.t("dashboard.overview.revenue")}</CardTitle>
              <div class="flex items-start gap-6 text-right">
                <div>
                  <div class="text-xs text-muted-foreground">Total revenue</div>
                  <div class="mt-1 text-xl font-semibold tabular-nums">
                    {formatPrice(props.data.totalRevenue)}
                  </div>
                </div>
                <div>
                  <div class="text-xs text-muted-foreground">Completion</div>
                  <div class="mt-1 text-xl font-semibold tabular-nums">
                    {props.completionRate}%
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {props.revenueChartData.length > 0 ? (
                <RevenueChart
                  points={props.revenueChartData}
                  formatDate={formatChartDate}
                  formatAxis={formatCompactPrice}
                />
              ) : (
                <div class="flex h-[280px] items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                  {props.t("dashboard.overview.noOrders")}
                </div>
              )}
            </CardContent>
          </Card>

          <div class="grid gap-5 sm:grid-cols-2 xl:col-span-5">
            {props.summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card class="border-border/70 bg-card">
                  <CardContent class="p-5">
                    <div class="flex items-start justify-between gap-3">
                      <div class="space-y-2">
                        <div class="text-sm text-muted-foreground">
                          {card.label}
                        </div>
                        <div class="text-3xl font-semibold tracking-tight">
                          {card.value}
                        </div>
                        <div class="text-xs text-muted-foreground">
                          {card.detail}
                        </div>
                      </div>
                      <div class="flex size-11 items-center justify-center rounded-lg bg-muted">
                        <Icon class="size-5 text-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section class="grid gap-5 xl:grid-cols-12">
          <Card class="border-border/70 xl:col-span-7">
            <CardHeader>
              <CardTitle>Total Revenue</CardTitle>
            </CardHeader>
            <CardContent class="space-y-6">
              <div class="grid gap-4 md:grid-cols-3">
                <RevenueStat
                  label="Revenue"
                  value={formatPrice(props.data.totalRevenue)}
                  tone="up"
                />
                <RevenueStat
                  label="Completed"
                  value={String(props.data.completedOrders)}
                  tone="neutral"
                />
                <RevenueStat
                  label="Pending"
                  value={String(props.data.pendingOrders)}
                  tone={props.data.pendingOrders > 0 ? "warn" : "up"}
                />
              </div>

              <div class="dashboard-subpanel space-y-4 p-4">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="text-sm font-medium">Catalog health</div>
                    <div class="text-xs text-muted-foreground">
                      Relative size across your catalog dimensions
                    </div>
                  </div>
                  <Badge variant="outline" class="bg-card">
                    <Palette class="size-3" />
                    Live sync
                  </Badge>
                </div>
                <div class="space-y-4">
                  {props.catalogHealth.map((item) => (
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between text-sm">
                        <span class="text-muted-foreground">{item.label}</span>
                        <span class="font-medium text-foreground">
                          {item.value}
                        </span>
                      </div>
                      <div class="h-2 rounded-full bg-muted">
                        <div
                          class={cn(
                            "h-full rounded-full transition-all",
                            item.accent,
                          )}
                          style={{
                            width: `${Math.max(
                              12,
                              Math.round(
                                (item.value / props.maxCatalogValue) * 100,
                              ),
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="border-border/70 xl:col-span-5">
            <CardHeader>
              <CardTitle>
                {props.t("dashboard.overview.latestProducts")}
              </CardTitle>
            </CardHeader>
            <CardContent class="space-y-3">
              {props.data.latestProducts.map((product) => (
                <Link
                  to="/dashboard/products/$id"
                  params={{ id: product.id }}
                  class="flex items-center gap-3 rounded-xl border border-border/70 bg-card p-3 transition-colors hover:bg-muted/20"
                >
                  <div class="size-14 overflow-hidden rounded-xl border border-border/60 bg-muted/50">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        class="size-full object-cover"
                      />
                    ) : (
                      <div class="flex size-full items-center justify-center text-xs font-medium text-muted-foreground">
                        {product.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate font-medium">{product.name}</div>
                    <div class="mt-1 text-xs text-muted-foreground">
                      {product.categoryName}
                    </div>
                  </div>
                  <ArrowRight class="size-4 text-muted-foreground" />
                </Link>
              ))}
              {props.data.latestProducts.length === 0 ? (
                <div class="dashboard-subpanel border-dashed! p-6 text-sm text-muted-foreground">
                  {props.t("dashboard.overview.noProducts")}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </section>

        <section class="grid gap-5 xl:grid-cols-12">
          <Card class="border-border/70 xl:col-span-7">
            <CardHeader>
              <div class="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>
                    {props.t("dashboard.overview.recentOrders")}
                  </CardTitle>
                </div>
                <Badge variant="outline" class="bg-card">
                  {props.data.recentOrders.length} records
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div class="overflow-hidden rounded-xl border border-border/70">
                <Table>
                  <TableHeader class="bg-muted/35">
                    <TableRow class="hover:bg-transparent">
                      <TableHead class="px-4">Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {props.data.recentOrders.map((order) => (
                      <TableRow class="bg-card hover:bg-muted/20">
                        <TableCell class="px-4 py-3.5">
                          <div class="font-medium">{order.orderNumber}</div>
                          <div class="text-xs text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell class="py-3.5">
                          <div class="flex items-center gap-3">
                            <Avatar size="sm">
                              <AvatarImage
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(order.customerName)}&background=f3f4f6&color=111827`}
                              />
                              <AvatarFallback>
                                {order.customerName.slice(0, 1).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div class="truncate">{order.customerName}</div>
                          </div>
                        </TableCell>
                        <TableCell class="py-3.5 font-medium">
                          {formatPrice(order.amount)}
                        </TableCell>
                        <TableCell class="py-3.5">
                          <StatusBadge status={order.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {props.data.recentOrders.length === 0 ? (
                  <div class="p-6 text-sm text-muted-foreground">
                    {props.t("dashboard.overview.noOrders")}
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card class="border-border/70 xl:col-span-5">
            <CardHeader>
              <CardTitle>Workspace signals</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <SignalRow
                label={props.t("dashboard.overview.pendingOrders")}
                value={`${props.data.pendingOrders} open`}
                helper="Needs manual follow-up"
              />
              <SignalRow
                label="Completed orders"
                value={`${props.data.completedOrders} done`}
                helper="Successfully processed"
              />
              <SignalRow
                label={props.t("dashboard.overview.featured")}
                value={`${props.data.featuredProducts} merchandised`}
                helper="Highlighted on storefront"
              />
              <SignalRow
                label={props.t("dashboard.overview.categories")}
                value={`${props.data.categoriesCount} groups`}
                helper="Catalog browsing structure"
              />
            </CardContent>
            <CardFooter class="justify-between bg-muted/25">
              <div class="text-sm text-muted-foreground">
                Keep your admin area focused and scannable.
              </div>
              <Button variant="outline" size="sm" class="bg-card">
                Review
              </Button>
            </CardFooter>
          </Card>
        </section>
      </div>
    </DashboardPageShell>
  );
}

const overviewDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const chartDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const compactPriceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatDate(value: string) {
  return overviewDateFormatter.format(new Date(value));
}

function formatChartDate(value: string) {
  return chartDateFormatter.format(new Date(value));
}

function formatCompactPrice(value: number) {
  return compactPriceFormatter.format(value);
}
