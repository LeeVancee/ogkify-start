import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { DashboardSettingsPage } from "@/components/dashboard/settings/settings-page";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminSessionQueryOptions } from "@/lib/admin/query-options";

export const Route = createFileRoute("/dashboard/settings/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminSessionQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const sessionQuery = useQuery(() => adminSessionQueryOptions());
  return <DashboardSettingsPage initialSession={sessionQuery.data} />;
}
