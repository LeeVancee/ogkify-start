import type { ComponentProps } from "@solidjs/web";
import { Separator as SdkSeparator } from "@ui-sdk/solid/separator";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export function Separator(props: ComponentProps<typeof SdkSeparator>) {
  return (
    <SdkSeparator
      {...omit(props, "class")}
      class={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        props.class,
      )}
    />
  );
}
