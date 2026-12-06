import Languages from "@lucide/solid/icons/languages";
import { SelectTrigger } from "@ui-sdk/solid/select";
import { For } from "solid-js";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { localeLabels, supportedLocales, useI18n } from "@/lib/i18n";

export function LanguageSwitcher(props: {
  dashboard?: boolean;
  shop?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();

  return (
    <Select
      value={locale()}
      onValueChange={(value) => {
        if (value) setLocale(value);
      }}
    >
      <SelectTrigger
        aria-label={t("common.language.label")}
        title={t("common.language.label")}
        render={(triggerProps) => (
          <button
            {...triggerProps}
            class="flex size-9 items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Languages class="size-5" aria-hidden="true" />
            <SelectValue class="sr-only">{localeLabels[locale()]}</SelectValue>
          </button>
        )}
      />
      <SelectContent
        align="end"
        alignItemWithTrigger={false}
        class={`${props.dashboard ? "dashboard-theme " : props.shop ? "shop-theme " : ""}w-40`}
      >
        <For each={supportedLocales}>
          {(option) => (
            <SelectItem value={option}>{localeLabels[option]}</SelectItem>
          )}
        </For>
      </SelectContent>
    </Select>
  );
}
