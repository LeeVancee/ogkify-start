import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ResourceForm } from "@/components/dashboard/resource/resource-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminColorQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminColor } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/colors/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(adminColorQueryOptions(params.id)),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const idRoute = Route.useParams();
  const { t } = useI18n();
  const colorQuery = useQuery(() => adminColorQueryOptions(idRoute().id));

  return (
    <ResourceForm
      title={t("dashboard.forms.editColor")}
      backHref="/dashboard/colors"
      fields={["name", "value"]}
      initialValues={{
        name: colorQuery.data.name,
        value: colorQuery.data.value,
      }}
      save={(values) =>
        saveAdminColor({ data: { id: colorQuery.data.id, values } })
      }
    />
  );
}
