import type { JSX } from "@solidjs/web";
import type { QueryClient } from "@tanstack/solid-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/solid-router";

import { NotFound } from "@/components/NotFound";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { getClientLocale, I18nProvider } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/server";
import { seo } from "@/lib/seo";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  locale: Locale;
}>()({
  beforeLoad: async () => {
    return {
      locale:
        typeof document === "undefined" ? await getLocale() : getClientLocale(),
    };
  },
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      ...seo({
        title: "OGKIFY",
        description:
          "OGKIFY 精選模型、公仔、組裝模型與角色周邊，為收藏者帶來值得展示的作品。",
      }),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },

      { rel: "icon", type: "image/svg+xml", href: "/tanstack-favicon.svg" },
    ],
  }),

  component: RootComponent,
  notFoundComponent: () => <NotFound />,
});

function RootComponent() {
  const localeRoute = Route.useRouteContext();

  return (
    <RootDocument locale={localeRoute().locale}>
      <I18nProvider initialLocale={localeRoute().locale}>
        <ThemeProvider>
          <Outlet />
          <Toaster />
        </ThemeProvider>
      </I18nProvider>
    </RootDocument>
  );
}

function RootDocument(props: { children: JSX.Element; locale: Locale }) {
  return (
    <html lang={props.locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        {props.children}
        <Scripts />
      </body>
    </html>
  );
}
