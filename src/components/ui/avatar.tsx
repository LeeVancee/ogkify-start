import type { ComponentProps } from "@solidjs/web";
import {
  Avatar as Root,
  AvatarImage as Image,
  AvatarFallback as Fallback,
} from "@ui-sdk/solid/avatar";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export function Avatar(
  props: ComponentProps<typeof Root> & { size?: "sm" | "default" | "lg" },
) {
  return (
    <Root
      {...omit(props, "class", "size")}
      class={cn(
        "relative flex shrink-0 overflow-hidden rounded-full",
        props.size === "sm"
          ? "size-6"
          : props.size === "lg"
            ? "size-10"
            : "size-8",
        props.class,
      )}
    />
  );
}

export function AvatarImage(props: ComponentProps<typeof Image>) {
  return (
    <Image
      {...omit(props, "class")}
      class={cn("aspect-square size-full object-cover", props.class)}
    />
  );
}

export function AvatarFallback(props: ComponentProps<typeof Fallback>) {
  return (
    <Fallback
      {...omit(props, "class")}
      class={cn(
        "flex size-full items-center justify-center rounded-full bg-muted",
        props.class,
      )}
    />
  );
}
