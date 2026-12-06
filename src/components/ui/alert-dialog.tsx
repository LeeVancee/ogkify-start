import type { ComponentProps, JSX } from "@solidjs/web";
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent as Content,
  AlertDialogDescription as Description,
  AlertDialogTitle as Title,
} from "@ui-sdk/solid/alert-dialog";
import { omit } from "solid-js";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export { AlertDialog, AlertDialogTrigger } from "@ui-sdk/solid/alert-dialog";
export { Button as AlertDialogAction };

export function AlertDialogContent(props: ComponentProps<typeof Content>) {
  return (
    <>
      <AlertDialogBackdrop class="fixed inset-0 z-50 bg-black/10 backdrop-blur-xs" />
      <Content
        {...omit(props, "class")}
        class={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-xs -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-background p-4 ring-1 ring-foreground/10 outline-none sm:max-w-sm",
          props.class,
        )}
      />
    </>
  );
}

export function AlertDialogHeader(props: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...omit(props, "class")}
      class={cn("grid gap-1.5 text-center sm:text-left", props.class)}
    />
  );
}

export function AlertDialogFooter(props: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...omit(props, "class")}
      class={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        props.class,
      )}
    />
  );
}

export function AlertDialogTitle(props: ComponentProps<typeof Title>) {
  return (
    <Title
      {...omit(props, "class")}
      class={cn("text-base font-medium", props.class)}
    />
  );
}

export function AlertDialogDescription(
  props: ComponentProps<typeof Description>,
) {
  return (
    <Description
      {...omit(props, "class")}
      class={cn("text-sm text-muted-foreground", props.class)}
    />
  );
}

export function AlertDialogCancel(props: { children: JSX.Element }) {
  return (
    <AlertDialogClose
      render={(buttonProps) => <Button {...buttonProps} variant="outline" />}
    >
      {props.children}
    </AlertDialogClose>
  );
}
