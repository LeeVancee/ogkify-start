import type { ComponentProps } from "@solidjs/web";
import {
  Tabs as Root,
  TabsList as List,
  TabsTab as Tab,
  TabsPanel as Panel,
} from "@ui-sdk/solid/tabs";
import { omit } from "solid-js";

import { cn } from "@/lib/utils";

export function Tabs(props: ComponentProps<typeof Root>) {
  return <Root {...props} render={(slot) => <div {...slot} />} />;
}

export function TabsList(props: ComponentProps<typeof List>) {
  return (
    <List
      {...omit(props, "class")}
      render={(slot) => <div {...slot} />}
      class={cn(
        "inline-flex items-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground",
        props.class,
      )}
    />
  );
}

export function TabsTrigger(props: ComponentProps<typeof Tab>) {
  return (
    <Tab
      {...omit(props, "class")}
      render={(slot) => <button {...slot} />}
      class={cn(
        "rounded-md px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm",
        props.class,
      )}
    />
  );
}

export function TabsContent(props: ComponentProps<typeof Panel>) {
  return (
    <Panel
      {...omit(props, "class")}
      render={(slot) => <div {...slot} />}
      class={cn(
        "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        props.class,
      )}
    />
  );
}
