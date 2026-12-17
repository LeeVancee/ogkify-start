import { createFileRoute } from "@tanstack/solid-router";

import { ResourceForm } from "@/components/dashboard/resource/resource-form";
import { useI18n } from "@/lib/i18n";
import { saveAdminEdition } from "@/server/admin/resources";

export const Route = createFileRoute("/dashboard/editions/new")({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useI18n();

  return (
    <ResourceForm
      title={t("dashboard.forms.newEdition")}
      backHref="/dashboard/editions"
      fields={["name", "value"]}
      initialValues={{ name: "", value: "" }}
      save={(values) => saveAdminEdition({ data: { values } })}
    />
  );
}
