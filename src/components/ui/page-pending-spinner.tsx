import LoaderCircle from "@lucide/solid/icons/loader-circle";

import { cn } from "@/lib/utils";

interface PagePendingSpinnerProps {
  class?: string;
  label?: string;
}

export function PagePendingSpinner(props: PagePendingSpinnerProps) {
  return (
    <output
      class={cn(
        "flex min-h-80 w-full flex-1 items-center justify-center p-6",
        props.class,
      )}
      aria-live="polite"
      aria-label={props.label ?? "Loading"}
    >
      <div class="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-5 shadow-sm">
        <div class="flex size-11 items-center justify-center rounded-full bg-muted">
          <LoaderCircle class="size-5 animate-spin text-muted-foreground" />
        </div>
        <div class="text-sm font-medium text-muted-foreground">
          {props.label ?? "Loading"}
        </div>
      </div>
    </output>
  );
}
