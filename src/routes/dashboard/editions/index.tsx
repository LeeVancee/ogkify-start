import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { DashboardPageShell } from "@/components/dashboard/layout/page-shell";
import { ResourceList } from "@/components/dashboard/resource/resource-list";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminEditionsQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { deleteAdminEdition } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/editions/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminEditionsQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useI18n();
  const editionsQuery = useQuery(() => adminEditionsQueryOptions());

  return (
    <DashboardPageShell title={t("dashboard.nav.editions")} hideHeader>
      <ResourceList
        title={t("dashboard.nav.editions")}
        items={editionsQuery.data}
        newHref="/dashboard/editions/new"
        editHref="/dashboard/editions/$id"
        showTitle
        onDelete={(id) => deleteAdminEdition({ data: id })}
      />
    </DashboardPageShell>
  );
}
