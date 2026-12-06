import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { DashboardPageShell } from "@/components/dashboard/layout/page-shell";
import { OrderList } from "@/components/dashboard/order/order-list";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminOrdersQueryOptions } from "@/lib/admin/query-options";
import type { OrderStatus } from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";
import { updateAdminOrderStatus } from "@/server/admin/orders";

export const Route = createFileRoute("/dashboard/orders/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminOrdersQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useI18n();
  const ordersQuery = useQuery(() => adminOrdersQueryOptions());

  return (
    <DashboardPageShell title={t("dashboard.nav.orders")} hideHeader>
      <OrderList
        orders={ordersQuery.data}
        updateStatus={(orderId, status: OrderStatus) =>
          updateAdminOrderStatus({ data: { orderId, status } })
        }
      />
    </DashboardPageShell>
  );
}
