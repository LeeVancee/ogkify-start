import { useQuery } from "@tanstack/solid-query";
import { createFileRoute } from "@tanstack/solid-router";

import { ProductForm } from "@/components/dashboard/product/product-form";
import { PagePendingSpinner } from "@/components/ui/page-pending-spinner";
import { productToFormValues } from "@/lib/admin/form-utils";
import {
  adminProductFormDataQueryOptions,
  adminProductQueryOptions,
} from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";
import { saveAdminProduct } from "@/server/admin/products";

export const Route = createFileRoute("/dashboard/products/$id")({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(adminProductQueryOptions(params.id)),
      context.queryClient.ensureQueryData(adminProductFormDataQueryOptions()),
    ]);
  },
  pendingComponent: PagePendingSpinner,
  component: RouteComponent,
});

function RouteComponent() {
  const idRoute = Route.useParams();
  const { t } = useI18n();
  const productQuery = useQuery(() => adminProductQueryOptions(idRoute().id));
  const formDataQuery = useQuery(() => adminProductFormDataQueryOptions());

  return (
    <ProductForm
      title={t("dashboard.forms.editProduct")}
      initialValues={productToFormValues(productQuery.data)}
      categories={formDataQuery.data.categories}
      colors={formDataQuery.data.colors}
      editions={formDataQuery.data.editions}
      save={(values) =>
        saveAdminProduct({ data: { id: productQuery.data.id, values } })
      }
    />
  );
}
