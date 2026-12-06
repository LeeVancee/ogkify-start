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
} from "@/components/dashboard/table/admin-table";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminQueryKeys } from "@/lib/admin/query-options";
import { useI18n } from "@/lib/i18n";

interface ResourceItem {
  id: string;
  name: string;
  value?: string | null;
  imageUrl?: string | null;
}

interface ResourceListProps {
  title: string;
  items: ResourceItem[];
  newHref: string;
  editHref: string;
  accent?: "color" | "image" | "text";
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>;
  showTitle?: boolean;
}

export function ResourceList(props: ResourceListProps) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [query, setQuery] = createSignal("");
  const [pendingDeleteId, setPendingDeleteId] = createSignal<string | null>(
    null,
  );
  const filtered = createMemo(() =>
    props.items.filter((item) =>
      [item.name, item.value ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(query().toLowerCase()),
    ),
  );

  async function confirmDelete() {
    const id = pendingDeleteId();
    if (!id) return;
    const result = await props.onDelete(id);
    if (result.success) {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
      setPendingDeleteId(null);
    } else {
      window.alert(
        result.error || t("dashboard.resources.productDeleteFailed"),
      );
    }
  }

  const columns = createMemo(() =>
    (props.accent ?? "text") === "image"
      ? [
          t("dashboard.table.image"),
          t("dashboard.table.name"),
          t("dashboard.table.value"),
          t("dashboard.table.actions"),
        ]
      : (props.accent ?? "text") === "color"
        ? [
            t("dashboard.table.swatch"),
            t("dashboard.table.name"),
            t("dashboard.table.value"),
            t("dashboard.table.actions"),
          ]
        : [
            t("dashboard.table.name"),
            t("dashboard.table.value"),
            t("dashboard.table.actions"),
          ],
  );

  return (
    <div class="flex h-full min-h-0 flex-col gap-4">
      <div class="dashboard-panel">
        <div class="flex flex-col gap-4 p-4 sm:p-5">
          {(props.showTitle ?? false) ? (
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 class="text-2xl font-semibold tracking-tight">
                {props.title}
              </h1>
            </div>
          ) : null}
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={query()}
              onInput={(event) => setQuery(event.target.value)}
              placeholder={t("dashboard.resources.searchResource", {
                resource: props.title.toLowerCase(),
              })}
              class="h-10 border-border/70 bg-card sm:max-w-xs"
            />
            <ButtonLink to={props.newHref} class="gap-2 sm:ml-auto">
              <Plus class="size-4" />
              {t("dashboard.resources.new")}
            </ButtonLink>
          </div>
        </div>

        <div>
          <AdminTable
            columns={columns()}
            empty={filtered().length === 0}
            emptyMessage={t("dashboard.resources.noMatchingRecords")}
            minWidth={
              (props.accent ?? "text") === "text"
                ? "min-w-[640px]"
                : "min-w-[760px]"
            }
          >
            {filtered().map((item) => (
              <AdminTableRow>
                {(props.accent ?? "text") === "image" ? (
                  <AdminTableCell>
                    <ResourceImage item={item} />
                  </AdminTableCell>
                ) : null}
                {(props.accent ?? "text") === "color" ? (
                  <AdminTableCell>
                    <ResourceSwatch item={item} />
                  </AdminTableCell>
                ) : null}
                <AdminTableCell>
                  <div class="font-medium">{item.name}</div>
                </AdminTableCell>
                <AdminTableCell>
                  <span class="text-muted-foreground">{item.value || "-"}</span>
                </AdminTableCell>
                <AdminTableCell class="w-28">
                  <div class="flex justify-end gap-2">
                    <ButtonLink
                      to={props.editHref}
                      params={{ id: item.id }}
                      variant="ghost"
                      size="icon-sm"
                    >
                      <Edit3 class="size-4" />
                    </ButtonLink>
                    <Button
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => setPendingDeleteId(item.id)}
                    >
                      <Trash2 class="size-4" />
                    </Button>
                  </div>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </AdminTable>
        </div>
      </div>
      <DeleteDialog
        open={Boolean(pendingDeleteId())}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
        onConfirm={confirmDelete}
        description={t("dashboard.resources.deleteResourceConfirm")}
      />
    </div>
  );
}

function ResourceImage(props: { item: ResourceItem }) {
  return (
    <div class="size-11 overflow-hidden rounded-xl border border-border/60 bg-muted/50">
      {props.item.imageUrl ? (
        <img src={props.item.imageUrl} alt="" class="size-full object-cover" />
      ) : (
        <div class="flex size-full items-center justify-center text-xs font-semibold text-muted-foreground">
          {props.item.name.slice(0, 1).toUpperCase()}
        </div>
      )}
    </div>
  );
}

function ResourceSwatch(props: { item: ResourceItem }) {
  return (
    <div
      class="size-7 rounded-md border"
      style={{ "background-color": props.item.value ?? "transparent" }}
    />
  );
}
