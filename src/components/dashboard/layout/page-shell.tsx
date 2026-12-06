import type { JSX } from "@solidjs/web";

import { cn } from "@/lib/utils";

interface DashboardPageShellProps {
  title: string;
  action?: JSX.Element;
  children: JSX.Element;
  aside?: JSX.Element;
  class?: string;
  hideHeader?: boolean;
}

export function DashboardPageShell(props: DashboardPageShellProps) {
  return (
    <div class="min-h-0 w-full flex-1 overflow-auto bg-muted/25">
      <div class="flex min-h-full flex-col gap-6 p-4 sm:p-6 md:p-7 xl:flex-row">
        <main class={cn("flex min-w-0 flex-1 flex-col gap-5", props.class)}>
          {!(props.hideHeader ?? false) ? (
            <div class="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div class="space-y-1">
                <h1 class="text-2xl font-semibold tracking-[-0.03em]">
                  {props.title}
                </h1>
              </div>
              {props.action ? <div class="shrink-0">{props.action}</div> : null}
            </div>
          ) : null}
          <div class="min-h-0 flex-1">{props.children}</div>
        </main>

        {props.aside ? (
          <aside class="w-full shrink-0 space-y-4 xl:w-80">{props.aside}</aside>
        ) : null}
      </div>
    </div>
  );
}
