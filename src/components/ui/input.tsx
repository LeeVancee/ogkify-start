import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export function Input(props: JSX.IntrinsicElements["input"]) {
  return (
    <input
      {...omit(props, "class")}
      data-slot="input"
      class={cn(
        "h-10 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive md:text-sm",
        props.class,
      )}
    />
  );
}
