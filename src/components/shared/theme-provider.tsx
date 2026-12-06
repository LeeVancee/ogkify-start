import type { JSX } from "@solidjs/web";
export function ThemeProvider(props: { children: JSX.Element }) {
  return <>{props.children}</>;
}
