import type { JSX } from "@solidjs/web";

export function CenteredCheckoutState(props: { children: JSX.Element }) {
  return (
    <div class="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
      {props.children}
    </div>
  );
}
