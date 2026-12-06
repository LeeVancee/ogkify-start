import type { ComponentProps } from "@solidjs/web";
import {
  MenuContent,
  MenuItem,
  MenuGroupLabel,
  MenuSeparator,
} from "@ui-sdk/solid/menu";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export {
  Menu as DropdownMenu,
  MenuGroup as DropdownMenuGroup,
  MenuTrigger as DropdownMenuTrigger,
  MenuShortcut as DropdownMenuShortcut,
} from "@ui-sdk/solid/menu";

export function DropdownMenuContent(props: ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      sideOffset={4}
      align="start"
      {...omit(props, "class")}
      class={cn(
        "z-50 min-w-32 rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10",
        props.class,
      )}
    />
  );
}

export function DropdownMenuItem(props: ComponentProps<typeof MenuItem>) {
  return (
    <MenuItem
      {...omit(props, "class")}
      class={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50 [&_svg]:size-4",
        props.class,
      )}
    />
  );
}

export function DropdownMenuLabel(
  props: ComponentProps<typeof MenuGroupLabel>,
) {
  return (
    <MenuGroupLabel
      {...omit(props, "class")}
      class={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        props.class,
      )}
    />
  );
}

export function DropdownMenuSeparator(
  props: ComponentProps<typeof MenuSeparator>,
) {
  return (
    <MenuSeparator
      {...omit(props, "class")}
      class={cn("-mx-1 my-1 h-px bg-border", props.class)}
    />
  );
}
