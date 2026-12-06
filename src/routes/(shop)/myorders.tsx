import ChevronDown from "@lucide/solid/icons/chevron-down";
import ChevronUp from "@lucide/solid/icons/chevron-up";
import CheckCircle from "@lucide/solid/icons/circle-check-big";
import Clock from "@lucide/solid/icons/clock";
import Package from "@lucide/solid/icons/package";
import ShoppingBag from "@lucide/solid/icons/shopping-bag";
import { useQueryClient, useQuery } from "@tanstack/solid-query";
import { createFileRoute, Link, redirect } from "@tanstack/solid-router";
import { createMemo, createSignal, Match, Switch } from "solid-js";

import { DeleteOrderButton } from "@/components/shop/orders/delete-order-button";
import { PayOrderButton } from "@/components/shop/orders/pay-order-button";
import {
  shopQueryKeys,
  shopUnpaidOrdersQueryOptions,
  shopUserOrdersQueryOptions,
} from "@/lib/shop/query-options";
import { formatPrice } from "@/lib/utils";
import { getSession } from "@/server/getSession";

export const Route = createFileRoute("/(shop)/myorders")({
  beforeLoad: async ({ location }) => {
    if (!(await getSession()))
      throw redirect({ to: "/login", search: { redirect: location.href } });
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(shopUserOrdersQueryOptions()),
      context.queryClient.ensureQueryData(shopUnpaidOrdersQueryOptions()),
    ]),
  pendingComponent: () => ordersPageLoading(),
  component: MyOrdersPage,
});

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  imageUrl: string | null;
  color?: { name: string; value: string } | null;
  size?: { name: string; value: string } | null;
}

interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  paymentStatus: string;
  totalAmount: number;
  items: Array<OrderItem>;
}

function statusBadge(status: string) {
  if (status === "PAID") {
    return (
      <span class="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200">
        <CheckCircle class="h-3 w-3" />
        Paid
      </span>
    );
  }
  if (status === "UNPAID") {
    return (
      <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
        <Clock class="h-3 w-3" />
        Unpaid
      </span>
    );
  }
  return (
    <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
      {status}
    </span>
  );
}

function MyOrdersPage() {
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = createSignal<string | null>(null);

  const allOrdersDataQuery = useQuery(() => shopUserOrdersQueryOptions());
  const unpaidOrdersDataQuery = useQuery(() => shopUnpaidOrdersQueryOptions());

  if (!allOrdersDataQuery.data.success || !unpaidOrdersDataQuery.data.success) {
    throw new Error("Failed to load orders");
  }

  const allOrders = createMemo(
    () => allOrdersDataQuery.data.orders as Array<Order>,
  );
  const unpaidOrderIds = createMemo(
    () =>
      new Set(
        (unpaidOrdersDataQuery.data.orders as Array<Order>).map(
          (order) => order.id,
        ),
      ),
  );

  return (
    <Switch
      fallback={
        <div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <div class="mb-10 flex items-end justify-between">
            <div>
              <p class="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                Account
              </p>
              <h1 class="text-3xl font-light tracking-tight text-slate-900">
                My Orders
              </h1>
            </div>
            <span class="text-sm text-slate-400">
              {allOrders().length} order{allOrders().length === 1 ? "" : "s"}
            </span>
          </div>

          <div class="space-y-3">
            {allOrders().map((order) => {
              const expanded = createMemo(() => expandedId() === order.id);
              const isUnpaid = createMemo(() => unpaidOrderIds().has(order.id));
              const previewImages = order.items
                .slice(0, 3)
                .flatMap((item) => (item.imageUrl ? [item.imageUrl] : []));

              return (
                <div class="overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-sm">
                  {/* Order header row */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded() ? null : order.id)}
                    class="flex w-full items-center gap-4 p-4 text-left sm:p-5 cursor-pointer"
                  >
                    {/* Product image previews */}
                    <div class="hidden shrink-0 sm:flex -space-x-2">
                      {previewImages.length > 0 ? (
                        previewImages.map((img, idx) => (
                          <img
                            src={img!}
                            alt=""
                            class="h-12 w-12 rounded-xl border-2 border-white object-cover"
                            style={{ "z-index": previewImages.length - idx }}
                          />
                        ))
                      ) : (
                        <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                          <Package class="h-5 w-5 text-slate-400" />
                        </div>
                      )}
                    </div>

                    {/* Order info */}
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-semibold text-slate-900">
                          {order.orderNumber}
                        </p>
                        {statusBadge(order.paymentStatus)}
                      </div>
                      <p class="mt-0.5 text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                        {" · "}
                        {order.items.length} item
                        {order.items.length === 1 ? "" : "s"}
                      </p>
                    </div>

                    {/* Total + chevron */}
                    <div class="flex shrink-0 items-center gap-3">
                      <span class="text-sm font-semibold text-slate-900 tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </span>
                      <div class="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                        {expanded() ? (
                          <ChevronUp class="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown class="h-3.5 w-3.5" />
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {expanded() ? (
                    <div class="border-t border-slate-100 bg-slate-50/70 px-4 pb-5 pt-4 sm:px-5">
                      {/* Items list */}
                      <div class="space-y-3">
                        {order.items.map((item) => {
                          if (!item.imageUrl) {
                            throw new Error(
                              `Order item image is missing for item ${item.id}`,
                            );
                          }

                          return (
                            <div class="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                              <img
                                src={item.imageUrl}
                                alt={item.productName}
                                class="h-16 w-16 shrink-0 rounded-lg object-cover"
                              />
                              <div class="min-w-0 flex-1">
                                <p class="truncate text-sm font-semibold text-slate-900">
                                  {item.productName}
                                </p>
                                <div class="mt-0.5 flex flex-wrap gap-1.5">
                                  {item.color ? (
                                    <span class="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                                      {item.color.name}
                                    </span>
                                  ) : null}
                                  {item.size ? (
                                    <span class="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                                      {item.size.name}
                                    </span>
                                  ) : null}
                                  <span class="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                                    × {item.quantity}
                                  </span>
                                </div>
                              </div>
                              <span class="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer: total + actions */}
                      <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div class="flex flex-wrap gap-2">
                          {isUnpaid() ? (
                            <>
                              <PayOrderButton orderId={order.id} />
                              <DeleteOrderButton
                                orderId={order.id}
                                orderNumber={order.orderNumber}
                                onDeleted={() =>
                                  queryClient.invalidateQueries({
                                    queryKey: shopQueryKeys.orders.all(),
                                  })
                                }
                              />
                            </>
                          ) : null}
                        </div>

                        <div class="text-right">
                          <p class="text-xs font-semibold uppercase tracking-widest text-slate-400">
                            Order Total
                          </p>
                          <p class="mt-0.5 text-2xl font-light tracking-tight text-slate-900">
                            {formatPrice(order.totalAmount)}
                          </p>
                          {order.paymentStatus === "PAID" ? (
                            <div class="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-green-600">
                              <CheckCircle class="h-3.5 w-3.5" />
                              Payment completed
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      }
    >
      <Match when={allOrders().length === 0}>
        {
          <div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
            <div class="mb-10">
              <p class="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                Account
              </p>
              <h1 class="text-3xl font-light tracking-tight text-slate-900">
                My Orders
              </h1>
            </div>
            <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-24 text-center">
              <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
                <Package class="h-8 w-8 text-slate-400" />
              </div>
              <p class="text-base font-medium text-slate-700">No orders yet</p>
              <p class="mt-1 text-sm text-slate-400">
                Your order history will appear here
              </p>
              <Link
                to="/products"
                class="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
              >
                <ShoppingBag class="h-4 w-4" />
                Start Shopping
              </Link>
            </div>
          </div>
        }
      </Match>
    </Switch>
  );
}

function ordersPageLoading() {
  return (
    <div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div class="mb-10">
        <p class="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
          Account
        </p>
        <h1 class="text-3xl font-light tracking-tight text-slate-900">
          My Orders
        </h1>
      </div>
      <div class="space-y-3">
        {[1, 2, 3].map(() => (
          <div class="h-20 animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
