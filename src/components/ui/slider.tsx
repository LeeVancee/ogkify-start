import type { ComponentProps } from "@solidjs/web";
import {
  Slider as Root,
  SliderControl,
  SliderTrack,
  SliderIndicator,
  SliderThumb,
} from "@ui-sdk/solid/slider";
import { omit } from "solid-js";

export function Slider(props: ComponentProps<typeof Root<number[]>>) {
  return (
    <Root
      {...omit(props, "aria-label")}
      class="w-full"
      render={(slot) => <div {...slot} />}
    >
      <SliderControl
        render={(slot) => <div {...slot} />}
        class="relative flex w-full touch-none items-center select-none"
      >
        <SliderTrack
          render={(slot) => <div {...slot} />}
          class="relative h-1 w-full grow rounded-full bg-muted"
        >
          <SliderIndicator
            render={(slot) => <div {...slot} />}
            class="h-full rounded-full bg-primary"
          />
        </SliderTrack>
        <SliderThumb
          render={(slot) => <div {...slot} />}
          index={0}
          aria-label={props["aria-label"]}
          class="size-3 rounded-full border border-ring bg-white focus-within:ring-3"
        />
        <SliderThumb
          render={(slot) => <div {...slot} />}
          index={1}
          aria-label={props["aria-label"]}
          class="size-3 rounded-full border border-ring bg-white focus-within:ring-3"
        />
      </SliderControl>
    </Root>
  );
}
