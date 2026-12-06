import { createMemo, createSignal, createUniqueId, For } from "solid-js";

import { formatPrice } from "@/lib/utils";

type Point = { date: string; order: string; revenue: number };

export function RevenueChart(props: {
  points: Point[];
  formatDate: (value: string) => string;
  formatAxis: (value: number) => string;
}) {
  const fillId = createUniqueId();
  const [active, setActive] = createSignal<number>();
  const xStart = 64;
  const xEnd = 618;
  const yTop = 30;
  const yBase = 245;
  const max = createMemo(() =>
    Math.max(1, ...props.points.map((point) => point.revenue)),
  );
  const coordinates = createMemo(() =>
    props.points.map((point, index) => ({
      ...point,
      x:
        props.points.length === 1
          ? (xStart + xEnd) / 2
          : xStart + ((xEnd - xStart) * index) / (props.points.length - 1),
      y: yBase - ((yBase - yTop) * point.revenue) / max(),
    })),
  );
  const line = createMemo(() =>
    coordinates()
      .map(({ x, y }) => `${x},${y}`)
      .join(" "),
  );
  const area = createMemo(() => {
    const points = coordinates();
    return points.length
      ? `${points[0].x},${yBase} ${line()} ${points.at(-1)?.x},${yBase}`
      : "";
  });
  const selected = () => coordinates()[active() ?? -1];

  return (
    <figure class="relative flex h-[280px] items-center">
      <svg
        class="h-full w-full overflow-visible"
        viewBox="0 0 640 280"
        aria-label="Revenue by order"
      >
        <defs>
          <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stop-color="var(--chart-1)" stop-opacity=".35" />
            <stop offset="95%" stop-color="var(--chart-1)" stop-opacity=".03" />
          </linearGradient>
        </defs>
        <For each={[0, 1, 2, 3, 4]}>
          {(step) => {
            const y = yBase - ((yBase - yTop) * step) / 4;
            return (
              <>
                <line
                  x1={xStart}
                  x2={xEnd}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                />
                <text
                  x={xStart - 8}
                  y={y + 4}
                  text-anchor="end"
                  class="fill-muted-foreground text-xs"
                >
                  {props.formatAxis((max() * step) / 4)}
                </text>
              </>
            );
          }}
        </For>
        <polygon points={area()} fill={`url(#${fillId})`} />
        <polyline
          points={line()}
          fill="none"
          stroke="var(--chart-1)"
          stroke-width="2"
        />
        <For each={coordinates()}>
          {(point, index) => (
            <>
              <text
                x={point.x}
                y={267}
                text-anchor="middle"
                class="fill-muted-foreground text-xs"
              >
                {props.formatDate(point.date)}
              </text>
              <circle
                cx={point.x}
                cy={point.y}
                r={active() === index() ? 6 : 3}
                fill="var(--chart-1)"
                tabindex={0}
                aria-label={`${point.order}: ${formatPrice(point.revenue)}`}
                onMouseEnter={() => setActive(index())}
                onMouseLeave={() => setActive(undefined)}
                onFocus={() => setActive(index())}
                onBlur={() => setActive(undefined)}
              />
            </>
          )}
        </For>
      </svg>
      {selected() && (
        <figcaption class="pointer-events-none absolute top-2 right-2 rounded-md border bg-popover px-3 py-2 text-xs shadow-sm">
          {selected()?.order} · {props.formatDate(selected()?.date ?? "")} ·{" "}
          {formatPrice(selected()?.revenue ?? 0)}
        </figcaption>
      )}
    </figure>
  );
}
