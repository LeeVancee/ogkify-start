import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

function Card(
  props: JSX.IntrinsicElements["div"] & { size?: "default" | "sm" },
) {
  const rest = omit(props, "class", "size");
  return (
    <div
      data-slot="card"
      data-size={props.size ?? "default"}
      class={cn(
        "group/card flex flex-col gap-4 overflow-hidden rounded-md border border-border bg-card py-4 text-sm text-card-foreground shadow-[0_2px_2px_rgba(0,0,0,0.04)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-md *:[img:last-child]:rounded-b-md",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardHeader(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-header"
      class={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-md px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardTitle(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-title"
      class={cn(
        "text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardDescription(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-description"
      class={cn("text-sm text-muted-foreground", props.class)}
      {...rest}
    />
  );
}

function CardAction(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-action"
      class={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        props.class,
      )}
      {...rest}
    />
  );
}

function CardContent(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-content"
      class={cn("px-4 group-data-[size=sm]/card:px-3", props.class)}
      {...rest}
    />
  );
}

function CardFooter(props: JSX.IntrinsicElements["div"]) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="card-footer"
      class={cn(
        "flex items-center rounded-b-md border-t bg-secondary p-4 group-data-[size=sm]/card:p-3",
        props.class,
      )}
      {...rest}
    />
  );
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
};
