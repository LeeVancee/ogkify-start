import MoreHorizontal from "@lucide/solid/icons/ellipsis";
import Filter from "@lucide/solid/icons/funnel";
import RefreshCcw from "@lucide/solid/icons/refresh-ccw";
import Search from "@lucide/solid/icons/search";
import SlidersHorizontal from "@lucide/solid/icons/sliders-horizontal";
import { useQueryClient } from "@tanstack/solid-query";
import { createMemo, createSignal } from "solid-js";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminQueryKeys } from "@/lib/admin/query-options";
import type { AdminOrderListItem, OrderStatus } from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";

type StatusFilter = "ALL" | OrderStatus;

interface OrderListProps {
  orders: AdminOrderListItem[];
  updateStatus: (
    orderId: string,
    status: OrderStatus,
  ) => Promise<{ success: boolean; error?: string }>;
}

const statusTabs: Array<{ label: string; value: StatusFilter }> = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Processing", value: "PROCESSING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Canceled", value: "CANCELLED" },
];
const orderDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const orderStatusActions: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "CANCELLED",
];

export function OrderList(props: OrderListProps) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [query, setQuery] = createSignal("");
  const [statusFilter, setStatusFilter] = createSignal<StatusFilter>("ALL");

  const filteredOrders = createMemo(() => {
    const normalized = query().trim().toLowerCase();
    const currentStatus = statusFilter();

    return props.orders.filter((order) => {
      const matchesStatus =
        currentStatus === "ALL" || order.status === currentStatus;
      return (
        matchesStatus &&
        [
          order.orderNumber,
          order.customerName,
          order.customerEmail,
          ...order.items.map((item) => item.productName),
        ].some((value) => value.toLowerCase().includes(normalized))
      );
    });
  });

  async function handleStatus(orderId: string, status: OrderStatus) {
    const result = await props.updateStatus(orderId, status);
    if (result.success) {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
    } else {
      window.alert(result.error || t("dashboard.orders.statusUpdateFailed"));
    }
  }

  return (
    <div class="flex min-h-0 flex-1 flex-col gap-4">
      <Card class="min-h-0 flex-1 bg-card">
        <CardContent class="flex h-full min-h-0 flex-col p-0">
          <div class="space-y-4 p-4 sm:p-5">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 class="text-2xl font-semibold tracking-tight">
                {t("dashboard.nav.orders")}
              </h1>
            </div>

            <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div class="flex flex-wrap items-center gap-2">
                {statusTabs.map((tab) => {
                  const active = createMemo(() => statusFilter() === tab.value);
                  return (
                    <button
                      type="button"
                      onClick={() => setStatusFilter(tab.value)}
                      class={cn(
                        "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                        active()
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <Button variant="outline" class="h-10 gap-2 bg-card">
                  <Filter class="size-4" />
                  Status
                </Button>
                <Button variant="outline" class="h-10 gap-2 bg-card">
                  <SlidersHorizontal class="size-4" />
                  Columns
                </Button>
              </div>
            </div>

            <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div class="relative w-full lg:max-w-sm">
                <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query()}
                  onInput={(event) => setQuery(event.target.value)}
                  placeholder="Search orders, customers, or products..."
                  class="h-10 bg-card pl-9"
                />
              </div>

              <div class="text-sm text-muted-foreground">
                Showing {filteredOrders().length} of {props.orders.length}{" "}
                orders
              </div>
            </div>
          </div>
          <div class="overflow-hidden rounded-[inherit]">
            <Table class="min-w-[1080px]">
              <TableHeader class="bg-muted/35">
                <TableRow class="hover:bg-transparent">
                  <TableHead class="px-5">#</TableHead>
                  <TableHead>
                    {t("dashboard.table.product") || "Product"}
                  </TableHead>
                  <TableHead>{t("dashboard.orders.amount")}</TableHead>
                  <TableHead>{t("dashboard.orders.customer")}</TableHead>
                  <TableHead>{t("dashboard.orders.created")}</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>{t("dashboard.orders.orderStatus")}</TableHead>
                  <TableHead>{t("dashboard.orders.payment")}</TableHead>
                  <TableHead class="w-[72px] text-right" />
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredOrders().length === 0 ? (
                  <TableRow class="bg-card hover:bg-card">
                    <TableCell
                      colspan={9}
                      class="px-5 py-16 text-center text-sm text-muted-foreground"
                    >
                      {t("dashboard.orders.noOrders")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders().map((order) => {
                    const primaryItem = order.items[0];
                    const extraItems = Math.max(order.itemCount - 1, 0);

                    return (
                      <TableRow class="bg-card hover:bg-muted/20">
                        <TableCell class="px-5 py-4 font-medium">
                          {order.orderNumber}
                        </TableCell>

                        <TableCell class="py-4">
                          <div class="flex items-center gap-3">
                            <div class="size-11 overflow-hidden rounded-xl border border-border/60 bg-muted/40">
                              {primaryItem?.imageUrl ? (
                                <img
                                  src={primaryItem.imageUrl}
                                  alt={primaryItem.productName}
                                  class="size-full object-cover"
                                />
                              ) : (
                                <div class="flex size-full items-center justify-center text-xs font-medium text-muted-foreground">
                                  {primaryItem?.productName
                                    ?.slice(0, 1)
                                    .toUpperCase() ?? "O"}
                                </div>
                              )}
                            </div>
                            <div class="min-w-0">
                              <div class="truncate font-medium">
                                {primaryItem?.productName ?? "Order item"}
                              </div>
                              <div class="truncate text-xs text-muted-foreground">
                                {extraItems > 0
                                  ? `+${extraItems} more item${extraItems > 1 ? "s" : ""}`
                                  : `${order.itemCount} item`}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell class="py-4 font-medium">
                          {formatPrice(order.totalAmount)}
                        </TableCell>

                        <TableCell class="py-4">
                          <div class="flex items-center gap-3">
                            <Avatar size="sm">
                              <AvatarImage
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  order.customerName,
                                )}&background=f3f4f6&color=111827`}
                              />
                              <AvatarFallback>
                                {order.customerName.slice(0, 1).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div class="min-w-0">
                              <div class="truncate font-medium">
                                {order.customerName}
                              </div>
                              <div class="truncate text-xs text-muted-foreground">
                                {order.customerEmail}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell class="py-4 text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </TableCell>

                        <TableCell class="py-4">
                          <Badge variant="outline" class="bg-card">
                            {inferOrderType(order)}
                          </Badge>
                        </TableCell>

                        <TableCell class="py-4">
                          <StatusBadge status={order.status} />
                        </TableCell>

                        <TableCell class="py-4">
                          <PaymentBadge status={order.paymentStatus} />
                        </TableCell>

                        <TableCell class="py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={(triggerProps) => (
                                <Button
                                  {...triggerProps}
                                  variant="ghost"
                                  size="icon-sm"
                                  class="bg-transparent"
                                >
                                  <MoreHorizontal class="size-4" />
                                  <span class="sr-only">Open menu</span>
                                </Button>
                              )}
                            />
                            <DropdownMenuContent
                              align="end"
                              class="dashboard-theme w-44"
                            >
                              {orderStatusActions.flatMap((status) =>
                                status === order.status
                                  ? []
                                  : [
                                      <DropdownMenuItem
                                        onSelect={() =>
                                          handleStatus(order.id, status)
                                        }
                                      >
                                        <RefreshCcw class="size-4" />
                                        Mark as {status.toLowerCase()}
                                      </DropdownMenuItem>,
                                    ],
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge(props: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    PENDING: "border-amber-200/70 bg-amber-50/70 text-amber-700",
    PROCESSING: "border-slate-200 bg-slate-50 text-slate-700",
    COMPLETED: "border-emerald-200/70 bg-emerald-50/70 text-emerald-700",
    CANCELLED: "border-rose-200/70 bg-rose-50/70 text-rose-700",
  };

  return (
    <span class={cn("dashboard-status", styles[props.status])}>
      {props.status.toLowerCase()}
    </span>
  );
}

function PaymentBadge(props: { status: AdminOrderListItem["paymentStatus"] }) {
  const styles = {
    PAID: "border-emerald-200/70 bg-emerald-50/70 text-emerald-700",
    UNPAID: "border-amber-200/70 bg-amber-50/70 text-amber-700",
    REFUNDED: "border-slate-200 bg-slate-50 text-slate-700",
    FAILED: "border-rose-200/70 bg-rose-50/70 text-rose-700",
  } as const;

  return (
    <span class={cn("dashboard-status", styles[props.status])}>
      {props.status.toLowerCase()}
    </span>
  );
}

function inferOrderType(order: AdminOrderListItem) {
  if (order.paymentStatus === "REFUNDED") return "Return";
  if (order.status === "CANCELLED") return "Canceled";
  return "Sale";
}

function formatDate(value: string) {
  return orderDateFormatter.format(new Date(value));
}
