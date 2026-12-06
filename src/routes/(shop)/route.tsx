import { createFileRoute, Outlet } from "@tanstack/solid-router";

import Footer from "@/components/shop/home/footer";
import Header from "@/components/shop/home/header";
import { sessionQueryOptions } from "@/lib/auth-query";
import { shopCartQueryOptions } from "@/lib/shop/query-options";

export const Route = createFileRoute("/(shop)")({
  component: RouteComponent,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(shopCartQueryOptions()),
      context.queryClient.ensureQueryData(sessionQueryOptions()),
    ]);
  },
});

function RouteComponent() {
  return (
    <div class="shop-theme flex min-h-screen flex-col">
      <a
        href="#store-content"
        class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        跳至主要內容
      </a>
      <Header />
      <main id="store-content" class="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
