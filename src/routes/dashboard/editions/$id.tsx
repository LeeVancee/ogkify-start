import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ResourceForm } from "@/components/dashboard/resource/resource-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminEditionQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminEdition } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/editions/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(adminEditionQueryOptions(params.id)),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const idRoute = Route.useParams();
  const { t } = useI18n();
  const editionQuery = useQuery(() => adminEditionQueryOptions(idRoute().id));

  return (
    <ResourceForm
      title={t("dashboard.forms.editEdition")}
      backHref="/dashboard/editions"
      fields={["name", "value"]}
      initialValues={{
        name: editionQuery.data.name,
        value: editionQuery.data.value,
      }}
      save={(values) =>
        saveAdminEdition({ data: { id: editionQuery.data.id, values } })
      }
    />
  );
}
