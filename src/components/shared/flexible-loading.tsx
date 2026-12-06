import Loader2 from "@lucide/solid/icons/loader-circle";

import { Skeleton } from "../ui/skeleton";

interface SpinnerLoadingProps {
  size?: "sm" | "md" | "lg";
  class?: string;
  text?: string;
}

export function SpinnerLoading(props: SpinnerLoadingProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div
      class={`flex min-h-[400px] flex-1 items-center justify-center ${props.class ?? ""}`}
    >
      <div class="flex flex-col items-center gap-2">
        <Loader2
          class={`${sizeClasses[props.size ?? "md"]} animate-spin text-muted-foreground`}
        />
        {props.text && (
          <p class="text-sm text-muted-foreground">{props.text}</p>
        )}
      </div>
    </div>
  );
}

interface CardGridLoadingProps {
  count?: number;
  cols?: 1 | 2 | 3 | 4;
  showButtons?: boolean;
  class?: string;
}

export function CardGridLoading(props: CardGridLoadingProps) {
  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  };

  return (
    <div
      class={`grid gap-6 ${gridClasses[props.cols ?? 4]} ${props.class ?? ""}`}
    >
      {Array.from({ length: props.count ?? 8 }).map(() => (
        <div class="space-y-4">
          <Skeleton class="aspect-square w-full rounded-lg" />
          <div class="space-y-2">
            <Skeleton class="h-5 w-4/5" />
            <Skeleton class="h-4 w-3/5" />
            <Skeleton class="h-6 w-1/4" />
          </div>
          {(props.showButtons ?? true) && (
            <div class="flex items-center justify-between">
              <Skeleton class="h-9 w-24" />
              <Skeleton class="h-9 w-9 rounded-full" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
