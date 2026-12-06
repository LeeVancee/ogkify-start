import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ResourceForm } from "@/components/dashboard/resource/resource-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminSizeQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminSize } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/sizes/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(adminSizeQueryOptions(params.id)),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const idRoute = Route.useParams();
  const { t } = useI18n();
  const sizeQuery = useQuery(() => adminSizeQueryOptions(idRoute().id));

  return (
    <ResourceForm
      title={t("dashboard.forms.editSize")}
      backHref="/dashboard/sizes"
      fields={["name", "value"]}
      initialValues={{ name: sizeQuery.data.name, value: sizeQuery.data.value }}
      save={(values) =>
        saveAdminSize({ data: { id: sizeQuery.data.id, values } })
      }
    />
  );
}
