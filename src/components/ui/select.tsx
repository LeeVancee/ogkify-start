import Check from "@lucide/solid/icons/check";
import ChevronDown from "@lucide/solid/icons/chevron-down";
import type { ComponentProps } from "@solidjs/web";
import {
  SelectContent as SdkSelectContent,
  SelectItem as SdkSelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger as SdkSelectTrigger,
} from "@ui-sdk/solid/select";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export { Select, SelectGroup, SelectValue } from "@ui-sdk/solid/select";

export function SelectTrigger(props: ComponentProps<typeof SdkSelectTrigger>) {
  return (
    <SdkSelectTrigger
      {...omit(props, "class", "children")}
      class={cn(
        "flex items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        props.class,
      )}
      render={(slot) => (
        <button {...slot}>
          {props.children}
          <ChevronDown class="size-4 opacity-50" aria-hidden="true" />
        </button>
      )}
    />
  );
}

export function SelectContent(props: ComponentProps<typeof SdkSelectContent>) {
  return (
    <SdkSelectContent
      sideOffset={4}
      {...omit(props, "class", "children")}
      class={cn(
        "z-50 min-w-36 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10",
        props.class,
      )}
    >
      <SelectList>
        {props.children as import("@solidjs/web").JSX.Element}
      </SelectList>
    </SdkSelectContent>
  );
}

export function SelectItem(props: { value: string; children: string }) {
  return (
    <SdkSelectItem
      value={props.value}
      class="relative flex cursor-default items-center rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
    >
      <SelectItemText>{props.children}</SelectItemText>
      <SelectItemIndicator class="absolute right-2">
        <Check class="size-4" aria-hidden="true" />
      </SelectItemIndicator>
    </SdkSelectItem>
  );
}
