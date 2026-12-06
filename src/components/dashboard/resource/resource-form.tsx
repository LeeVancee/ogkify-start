import ArrowLeft from "@lucide/solid/icons/arrow-left";
import Save from "@lucide/solid/icons/save";
import type { JSX } from "@solidjs/web";
import { useQueryClient } from "@tanstack/solid-query";
import { useRouter } from "@tanstack/solid-router";
import { createMemo, createSignal } from "solid-js";

import { CloudinaryImageUpload } from "@/components/dashboard/forms/cloudinary-image-upload";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminQueryKeys } from "@/lib/admin/query-options";
import type { AdminResourceFormValues } from "@/lib/admin/types";
import { useI18n } from "@/lib/i18n";

interface ResourceFormProps {
  title: string;
  backHref: string;
  initialValues: AdminResourceFormValues;
  fields: Array<"name" | "value" | "imageUrl">;
  save: (
    values: AdminResourceFormValues,
  ) => Promise<{ success: boolean; error?: string }>;
}

export function ResourceForm(props: ResourceFormProps) {
  const { t } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [values, setValues] = createSignal(props.initialValues);
  const imageUrls = createMemo(() => {
    const url = values().imageUrl;
    return url ? [url] : [];
  });
  const [isPending, setIsPending] = createSignal(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setIsPending(true);
    const result = await props.save(values());
    setIsPending(false);

    if (result.success) {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
      router.navigate({ to: props.backHref });
    } else {
      window.alert(result.error || t("dashboard.resources.saveFailed"));
    }
  }

  return (
    <div class="min-h-0 w-full flex-1 overflow-auto">
      <div class="border-b border-border/70 bg-background px-4 py-3 md:px-7">
        <ButtonLink to={props.backHref} variant="ghost" size="sm" class="gap-2">
          <ArrowLeft class="size-4" />
          {t("dashboard.actions.back")}
        </ButtonLink>
      </div>
      <form
        onSubmit={handleSubmit}
        class="flex min-h-full w-full flex-col gap-5 p-4 sm:p-6 md:p-7"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 class="text-2xl font-semibold tracking-tight">{props.title}</h1>
          </div>
          <Button
            type="submit"
            disabled={isPending()}
            class="w-full gap-2 sm:w-auto"
          >
            <Save class="size-4" />
            {isPending()
              ? t("dashboard.actions.saving")
              : t("dashboard.actions.save")}
          </Button>
        </div>

        <div class="dashboard-panel grid flex-1 content-start gap-5 p-4 md:p-5 xl:grid-cols-2">
          {props.fields.includes("name") ? (
            <Field label={t("dashboard.table.name")}>
              <Input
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
          ) : null}

          {props.fields.includes("value") ? (
            <Field label={t("dashboard.table.value")}>
              <Input
                value={values().value ?? ""}
                onInput={(event) =>
                  setValues((current) => ({
                    ...current,
                    value: event.target.value,
                  }))
                }
                required
              />
            </Field>
          ) : null}

          {props.fields.includes("imageUrl") ? (
            <Field label={t("dashboard.table.image")} class="xl:col-span-2">
              <CloudinaryImageUpload
                value={imageUrls()}
                onChange={(images) =>
                  setValues((current) => ({
                    ...current,
                    imageUrl: images[0] ?? "",
                  }))
                }
                maxFiles={1}
                disabled={isPending()}
                imageAlt={values().name || t("dashboard.table.image")}
              />
            </Field>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function Field(props: {
  label: string;
  children: JSX.Element;
  class?: string;
}) {
  return (
    <label class={`block space-y-2 ${props.class ?? ""}`}>
      <span class="text-sm font-medium">{props.label}</span>
      {props.children}
    </label>
  );
}
