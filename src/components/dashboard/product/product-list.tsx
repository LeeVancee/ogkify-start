import Edit3 from "@lucide/solid/icons/pen-line";
import Plus from "@lucide/solid/icons/plus";
import Trash2 from "@lucide/solid/icons/trash";
import { useQueryClient } from "@tanstack/solid-query";
import { createMemo, createSignal } from "solid-js";

import { DeleteDialog } from "@/components/dashboard/delete-dialog";
import {
  AdminTable,
  AdminTableCell,
  AdminTableRow,
  StatusPill,
} from "@/components/dashboard/table/admin-table";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminQueryKeys } from "@/lib/admin/query-options";
import type { AdminProductListItem } from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";

interface ProductListProps {
  products: AdminProductListItem[];
  deleteProduct: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function ProductList(props: ProductListProps) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [query, setQuery] = createSignal("");
  const [pendingDeleteId, setPendingDeleteId] = createSignal<string | null>(
    null,
  );

  const filtered = createMemo(() =>
    props.products.filter((product) =>
      [product.name, product.categoryName, product.price]
        .join(" ")
        .toLowerCase()
        .includes(query().toLowerCase()),
    ),
  );

  async function confirmDelete() {
    const id = pendingDeleteId();
    if (!id) return;
    const result = await props.deleteProduct(id);
    if (result.success) {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
      setPendingDeleteId(null);
    } else {
      window.alert(
        result.error || t("dashboard.resources.productDeleteFailed"),
      );
    }
  }

  return (
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={query()}
          onInput={(event) => setQuery(event.target.value)}
          placeholder={t("dashboard.resources.searchProducts")}
          class="h-9 sm:max-w-xs"
        />
        <ButtonLink to="/dashboard/products/new" class="gap-2 sm:ml-auto">
          <Plus class="size-4" />
          {t("dashboard.resources.product")}
        </ButtonLink>
      </div>

      <AdminTable
        columns={[
          t("dashboard.table.image"),
          t("dashboard.table.product"),
          t("dashboard.table.category"),
          t("dashboard.table.price"),
          t("dashboard.table.colors"),
          t("dashboard.table.editions"),
          t("dashboard.table.featured"),
          t("dashboard.table.archived"),
          t("dashboard.table.actions"),
        ]}
        empty={filtered().length === 0}
        emptyMessage={t("dashboard.resources.noMatchingProducts")}
        minWidth="min-w-[1080px]"
      >
        {filtered().map((product) => (
          <AdminTableRow>
            <AdminTableCell>
              <div class="size-12 overflow-hidden rounded-md bg-muted">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt=""
                    class="size-full object-cover"
                  />
                ) : null}
              </div>
            </AdminTableCell>
            <AdminTableCell>
              <div class="max-w-64">
                <div class="truncate font-medium">{product.name}</div>
                <div class="truncate text-xs text-muted-foreground">
                  {t(
                    product.imageCount === 1
                      ? "dashboard.resources.image_one"
                      : "dashboard.resources.image_other",
                    { count: product.imageCount },
                  )}
                </div>
              </div>
            </AdminTableCell>
            <AdminTableCell>{product.categoryName}</AdminTableCell>
            <AdminTableCell>{formatPrice(product.price)}</AdminTableCell>
            <AdminTableCell>
              <div class="flex items-center gap-1">
                {product.colors.slice(0, 5).map((color) => (
                  <span
                    class="size-4 rounded-full border"
                    title={color.name}
                    style={{ "background-color": color.value }}
                  />
                ))}
              </div>
            </AdminTableCell>
            <AdminTableCell>
              <span class="text-muted-foreground">
                {product.editions
                  .map((edition) => edition.value ?? edition.name)
                  .join(", ") || "-"}
              </span>
            </AdminTableCell>
            <AdminTableCell>
              <StatusPill tone={product.isFeatured ? "success" : "neutral"}>
                {product.isFeatured
                  ? t("dashboard.resources.yes")
                  : t("dashboard.resources.no")}
              </StatusPill>
            </AdminTableCell>
            <AdminTableCell>
              <StatusPill tone={product.isArchived ? "warning" : "neutral"}>
                {product.isArchived
                  ? t("dashboard.resources.yes")
                  : t("dashboard.resources.no")}
              </StatusPill>
            </AdminTableCell>
            <AdminTableCell class="w-28">
              <div class="flex justify-end gap-2">
                <ButtonLink
                  to="/dashboard/products/$id"
                  params={{ id: product.id }}
                  variant="ghost"
                  size="icon-sm"
                >
                  <Edit3 class="size-4" />
                </ButtonLink>
                <Button
                  variant="destructive"
                  size="icon-sm"
                  onClick={() => setPendingDeleteId(product.id)}
                >
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </AdminTableCell>
          </AdminTableRow>
        ))}
      </AdminTable>
      <DeleteDialog
        open={Boolean(pendingDeleteId())}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
        onConfirm={confirmDelete}
        description={t("dashboard.resources.deleteProductConfirm")}
      />
    </div>
  );
}
