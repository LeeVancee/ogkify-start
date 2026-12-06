import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { DashboardPageShell } from "@/components/dashboard/layout/page-shell";
import { ResourceList } from "@/components/dashboard/resource/resource-list";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminColorsQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { deleteAdminColor } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/colors/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminColorsQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useI18n();
  const colorsQuery = useQuery(() => adminColorsQueryOptions());

  return (
    <DashboardPageShell title={t("dashboard.nav.colors")} hideHeader>
      <ResourceList
        title={t("dashboard.nav.colors")}
        items={colorsQuery.data}
        newHref="/dashboard/colors/new"
        editHref="/dashboard/colors/$id"
        accent="color"
        showTitle
        onDelete={(id) => deleteAdminColor({ data: id })}
      />
    </DashboardPageShell>
  );
}
