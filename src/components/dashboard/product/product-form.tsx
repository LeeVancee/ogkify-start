import ArrowLeft from "@lucide/solid/icons/arrow-left";
import Save from "@lucide/solid/icons/save";
import type { JSX } from "@solidjs/web";
import { useQueryClient } from "@tanstack/solid-query";
import { useRouter } from "@tanstack/solid-router";
import { createSignal } from "solid-js";

import { CloudinaryImageUpload } from "@/components/dashboard/forms/cloudinary-image-upload";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emptyProductFormValues } from "@/lib/admin/form-utils";
import { adminQueryKeys } from "@/lib/admin/query-options";
import type {
  AdminColorOption,
  AdminOption,
  AdminProductFormValues,
} from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";

interface ProductFormProps {
  title: string;
  initialValues?: AdminProductFormValues;
  categories: AdminOption[];
  colors: AdminColorOption[];
  editions: AdminOption[];
  save: (
    values: AdminProductFormValues,
  ) => Promise<{ success: boolean; error?: string }>;
}

export function ProductForm(props: ProductFormProps) {
  const { t } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [values, setValues] = createSignal(
    props.initialValues ?? emptyProductFormValues(),
  );
  const [isPending, setIsPending] = createSignal(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setIsPending(true);
    const result = await props.save(values()).catch((error: unknown) => ({
      success: false,
      error: error instanceof Error ? error.message : undefined,
    }));
    setIsPending(false);

    if (result.success) {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
      router.navigate({ to: "/dashboard/products" });
    } else {
      window.alert(result.error || t("dashboard.resources.saveFailed"));
    }
  }

  function updateVariant(
    index: number,
    field: "colorId" | "editionId",
    id: string,
  ) {
    setValues((current) => ({
      ...current,
      variants: current.variants.map((variant, row) =>
        row === index ? { ...variant, [field]: id || null } : variant,
      ),
    }));
  }

  return (
    <div class="min-h-0 w-full flex-1 overflow-auto">
      <div class="border-b border-border/70 bg-background px-4 py-3 md:px-7">
        <ButtonLink
          to="/dashboard/products"
          variant="ghost"
          size="sm"
          class="gap-2"
        >
          <ArrowLeft class="size-4" />
          {t("dashboard.actions.back")}
        </ButtonLink>
      </div>

      <form
        onSubmit={handleSubmit}
        class="grid min-h-full w-full gap-5 p-4 sm:p-6 md:p-7 xl:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <main class="flex min-w-0 flex-col gap-4">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 class="text-2xl font-semibold tracking-tight">
                {props.title}
              </h1>
            </div>
          </div>

          <section class="dashboard-panel space-y-4 p-4 md:p-5">
            <Field label={t("dashboard.forms.productName")}>
              <Input
                aria-label={t("dashboard.forms.productName")}
                value={values().name}
                onInput={(event) =>
                  setValues((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <Field label={t("dashboard.forms.description")}>
              <textarea
                aria-label={t("dashboard.forms.description")}
                value={values().description}
                onInput={(event) =>
                  setValues((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                required
                rows={5}
                class="w-full rounded-lg border border-border/70 bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40"
              />
            </Field>
            <div class="grid gap-4 sm:grid-cols-2">
              <Field label={t("dashboard.forms.price")}>
                <Input
                  value={values().price}
                  onInput={(event) =>
                    setValues((current) => ({
                      ...current,
                      price: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
              <Field label={t("dashboard.forms.category")}>
                <select
                  value={values().categoryId}
                  onInput={(event) =>
                    setValues((current) => ({
                      ...current,
                      categoryId: event.target.value,
                    }))
                  }
                  required
                  class="h-9 w-full rounded-lg border border-border/70 bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                >
                  <option value="">
                    {t("dashboard.forms.selectCategory")}
                  </option>
                  {props.categories.map((category) => (
                    <option value={category.id}>{category.name}</option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          <section class="dashboard-panel flex-1 space-y-4 p-4 md:p-5">
            <Field label={t("dashboard.forms.images")}>
              <CloudinaryImageUpload
                value={values().images.filter(Boolean)}
                onChange={(images) =>
                  setValues((current) => ({
                    ...current,
                    images,
                  }))
                }
                maxFiles={8}
                disabled={isPending()}
                imageAlt={values().name || t("dashboard.forms.productImage")}
              />
            </Field>
          </section>
        </main>

        <aside class="flex min-w-0 flex-col gap-4">
          <section class="dashboard-panel space-y-4 p-4 md:p-5">
            <h2 class="text-sm font-semibold">{t("dashboard.forms.status")}</h2>
            <label class="flex items-center justify-between gap-3 text-sm">
              {t("dashboard.forms.featured")}
              <input
                type="checkbox"
                checked={values().isFeatured}
                onInput={(event) =>
                  setValues((current) => ({
                    ...current,
                    isFeatured: event.target.checked,
                  }))
                }
              />
            </label>
            <label class="flex items-center justify-between gap-3 text-sm">
              {t("dashboard.forms.archived")}
              <input
                type="checkbox"
                checked={values().isArchived}
                onInput={(event) =>
                  setValues((current) => ({
                    ...current,
                    isArchived: event.target.checked,
                  }))
                }
              />
            </label>
          </section>

          <fieldset class="dashboard-panel space-y-3 p-4">
            <legend class="text-sm font-semibold">
              {t("dashboard.forms.variants")}
            </legend>
            {values().variants.map((variant, index) => (
              <div class="grid grid-cols-2 gap-2">
                <Field label={t("dashboard.forms.colors")}>
                  <select
                    value={variant.colorId ?? ""}
                    onChange={(event) =>
                      updateVariant(index, "colorId", event.target.value)
                    }
                    class="w-full rounded-lg border border-border bg-background p-2 text-sm"
                  >
                    <option value="">{t("dashboard.forms.noColor")}</option>
                    {props.colors.map((color) => (
                      <option value={color.id}>{color.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label={t("dashboard.forms.editions")}>
                  <select
                    value={variant.editionId ?? ""}
                    onChange={(event) =>
                      updateVariant(index, "editionId", event.target.value)
                    }
                    class="w-full rounded-lg border border-border bg-background p-2 text-sm"
                  >
                    <option value="">{t("dashboard.forms.noEdition")}</option>
                    {props.editions.map((edition) => (
                      <option value={edition.id}>{edition.name}</option>
                    ))}
                  </select>
                </Field>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={values().variants.length === 1}
                  onClick={() =>
                    setValues((current) => ({
                      ...current,
                      variants: current.variants.filter(
                        (_, row) => row !== index,
                      ),
                    }))
                  }
                >
                  {t("dashboard.forms.removeVariant")}
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setValues((current) => ({
                  ...current,
                  variants: [
                    ...current.variants,
                    { colorId: null, editionId: null },
                  ],
                }))
              }
            >
              {t("dashboard.forms.addVariant")}
            </Button>
          </fieldset>

          <Button type="submit" disabled={isPending()} class="w-full gap-2">
            <Save class="size-4" />
            {isPending()
              ? t("dashboard.actions.saving")
              : t("dashboard.actions.saveProduct")}
          </Button>
        </aside>
      </form>
    </div>
  );
}

function Field(props: { label: string; children: JSX.Element }) {
  return (
    <label class="block space-y-2">
      <span class="text-sm font-medium">{props.label}</span>
      {props.children}
    </label>
  );
}
