import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { DashboardOverview } from "@/components/dashboard/overview/overview";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { dashboardOverviewQueryOptions } from "@/lib/admin/query-options";

export const Route = createFileRoute("/dashboard/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(dashboardOverviewQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const dataQuery = useQuery(() => dashboardOverviewQueryOptions());
  return <DashboardOverview data={dataQuery.data} />;
}
