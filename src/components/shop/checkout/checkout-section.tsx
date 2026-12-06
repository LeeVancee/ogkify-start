import type { JSX } from "@solidjs/web";

export function CheckoutSection(props: {
  step: string;
  title: string;
  children: JSX.Element;
}) {
  return (
    <section class="border-t border-border pt-7 pb-2">
      <h2 class="mb-6 flex items-center gap-3 text-lg font-medium tracking-tight">
        <span class="inline-flex size-7 items-center justify-center rounded-full border border-border text-[11px] font-normal tabular-nums text-muted-foreground">
          {props.step}
        </span>
        {props.title}
      </h2>
      {props.children}
    </section>
  );
}
