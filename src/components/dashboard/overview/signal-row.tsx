export function SignalRow(props: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div class="rounded-xl border border-border/70 bg-card p-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="text-sm font-medium">{props.label}</div>
          <div class="mt-1 text-xs text-muted-foreground">{props.helper}</div>
        </div>
        <div class="text-sm font-semibold">{props.value}</div>
      </div>
    </div>
  );
}
