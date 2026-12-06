import X from "@lucide/solid/icons/x";
import type { ComponentProps, JSX } from "@solidjs/web";
import {
  DialogContent,
  DialogBackdrop,
  DialogClose,
} from "@ui-sdk/solid/dialog";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export {
  Dialog as Sheet,
  DialogTitle as SheetTitle,
  DialogDescription as SheetDescription,
  DialogClose as SheetClose,
  DialogTrigger as SheetTrigger,
} from "@ui-sdk/solid/dialog";

export function SheetContent(
  props: ComponentProps<typeof DialogContent> & {
    side?: "left" | "right";
    showCloseButton?: boolean;
  },
) {
  return (
    <>
      <DialogBackdrop class="fixed inset-0 z-50 bg-black/10 backdrop-blur-xs" />
      <DialogContent
        {...omit(props, "children", "class", "side", "showCloseButton")}
        data-slot="sheet-content"
        data-side={props.side ?? "right"}
        class={cn(
          "fixed inset-y-0 z-50 flex h-full w-3/4 flex-col gap-4 bg-background text-sm shadow-lg data-[side=left]:left-0 data-[side=left]:border-r data-[side=right]:right-0 data-[side=right]:border-l sm:max-w-sm",
          props.class,
        )}
      >
        {props.children as JSX.Element}
        {props.showCloseButton !== false && (
          <DialogClose class="absolute top-3 right-3 inline-flex size-7 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <X class="size-4" />
            <span class="sr-only">Close</span>
          </DialogClose>
        )}
      </DialogContent>
    </>
  );
}

export function SheetHeader(props: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...omit(props, "class")}
      class={cn("flex flex-col gap-0.5 p-4", props.class)}
    />
  );
}

export function SheetFooter(props: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...omit(props, "class")}
      class={cn("mt-auto flex flex-col gap-2 p-4", props.class)}
    />
  );
}
