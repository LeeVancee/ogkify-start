import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ProductForm } from "@/components/dashboard/product/product-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { adminProductFormDataQueryOptions } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminProduct } from "@/server/admin/products";

export const Route = createFileRoute("/dashboard/products/new")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(adminProductFormDataQueryOptions()),
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useI18n();
  const dataQuery = useQuery(() => adminProductFormDataQueryOptions());

  return (
    <ProductForm
      title={t("dashboard.forms.newProduct")}
      categories={dataQuery.data.categories}
      colors={dataQuery.data.colors}
      editions={dataQuery.data.editions}
      save={(values) => saveAdminProduct({ data: { values } })}
    />
  );
}
