import { cn } from "@/lib/utils";

export function RevenueStat(props: {
  label: string;
  value: string;
  tone: "up" | "warn" | "neutral";
}) {
  return (
    <div class="rounded-xl border border-border/70 bg-card p-4">
      <div class="text-sm text-muted-foreground">{props.label}</div>
      <div class="mt-2 text-2xl font-semibold tracking-tight">
        {props.value}
      </div>
      <div
        class={cn(
          "mt-2 text-xs font-medium",
          props.tone === "up" && "text-emerald-600",
          props.tone === "warn" && "text-amber-600",
          props.tone === "neutral" && "text-muted-foreground",
        )}
      >
        {props.tone === "up"
          ? "Healthy"
          : props.tone === "warn"
            ? "Watch list"
            : "Stable"}
      </div>
    </div>
  );
}
