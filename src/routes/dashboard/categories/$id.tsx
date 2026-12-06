import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ResourceForm } from "@/components/dashboard/resource/resource-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminCategoryQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminCategory } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/categories/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(adminCategoryQueryOptions(params.id)),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const idRoute = Route.useParams();
  const { t } = useI18n();
  const categoryQuery = useQuery(() => adminCategoryQueryOptions(idRoute().id));

  return (
    <ResourceForm
      title={t("dashboard.forms.editCategory")}
      backHref="/dashboard/categories"
      fields={["name", "imageUrl"]}
      initialValues={{
        name: categoryQuery.data.name,
        imageUrl: categoryQuery.data.imageUrl ?? "",
      }}
      save={(values) =>
        saveAdminCategory({ data: { id: categoryQuery.data.id, values } })
      }
    />
  );
}
