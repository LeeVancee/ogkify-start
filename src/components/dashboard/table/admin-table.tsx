import type { JSX } from "@solidjs/web";

import { cn } from "@/lib/utils";

interface AdminTableProps {
  columns: string[];
  children: JSX.Element;
  empty?: boolean;
  emptyMessage?: string;
  minWidth?: string;
}

export function AdminTable(props: AdminTableProps) {
  return (
    <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[inherit] bg-card">
      <div class="min-h-0 w-full flex-1 overflow-auto">
        <table
          class={cn(
            "w-full border-collapse text-sm",
            props.minWidth ?? "min-w-[760px]",
          )}
        >
          <thead class="bg-muted/35 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <tr>
              {props.columns.map((column) => (
                <th class="px-5 py-4 text-left font-medium">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody class="divide-y">
            {(props.empty ?? false) ? null : props.children}
          </tbody>
        </table>
      </div>
      {(props.empty ?? false) ? (
        <div class="flex min-h-56 items-center justify-center p-8 text-center text-sm text-muted-foreground">
          {props.emptyMessage ?? "No records found."}
        </div>
      ) : null}
    </div>
  );
}

export function AdminTableCell(props: {
  children: JSX.Element;
  class?: string;
}) {
  return (
    <td class={cn("px-5 py-4 align-middle", props.class)}>{props.children}</td>
  );
}

export function AdminTableRow(props: { children: JSX.Element }) {
  return (
    <tr class="bg-card transition-colors hover:bg-muted/20">
      {props.children}
    </tr>
  );
}

export function StatusPill(props: {
  children: JSX.Element;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  return (
    <span
      class={cn(
        "dashboard-status",
        (props.tone ?? "neutral") === "neutral" &&
          "bg-muted text-muted-foreground",
        (props.tone ?? "neutral") === "success" &&
          "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        (props.tone ?? "neutral") === "warning" &&
          "bg-amber-500/10 text-amber-700 dark:text-amber-300",
        (props.tone ?? "neutral") === "danger" &&
          "bg-destructive/10 text-destructive",
      )}
    >
      {props.children}
    </span>
  );
}
