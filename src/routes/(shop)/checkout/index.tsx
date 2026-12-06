import ArrowLeft from "@lucide/solid/icons/arrow-left";
import Loader2 from "@lucide/solid/icons/loader-circle";
import LockKeyhole from "@lucide/solid/icons/lock-keyhole";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery } from "@tanstack/solid-query";
import { createFileRoute, Link, redirect } from "@tanstack/solid-router";
import { Match, Show, Switch } from "solid-js";
import { z } from "zod";

import { CheckoutMessage } from "@/components/shop/checkout/checkout-message";
import { CheckoutPaymentForm } from "@/components/shop/checkout/checkout-payment-form";
import { OrderSnapshot } from "@/components/shop/checkout/order-snapshot";
import { env } from "@/env/client";
import { useI18n } from "@/lib/i18n";
import { shopCheckoutOrderQueryOptions } from "@/lib/shop/query-options";
import { getSession } from "@/server/getSession";

const stripePromise = env.VITE_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(env.VITE_STRIPE_PUBLISHABLE_KEY, {
      developerTools: {
        assistant: { enabled: false },
      },
    })
  : null;

const searchParamsSchema = z.object({
  order_id: z.string().optional(),
});

export const Route = createFileRoute("/(shop)/checkout/")({
  validateSearch: searchParamsSchema,
  beforeLoad: async ({ location }) => {
    if (!(await getSession()))
      throw redirect({ to: "/login", search: { redirect: location.href } });
  },
  loaderDeps: ({ search }) => ({
    orderId: search.order_id,
  }),
  loader: ({ context, deps }) => {
    if (!deps.orderId) {
      return null;
    }

    return context.queryClient.ensureQueryData(
      shopCheckoutOrderQueryOptions(deps.orderId),
    );
  },
  pendingComponent: () => (
    <div class="shop-shell flex min-h-[60vh] items-center justify-center">
      <Loader2 class="h-10 w-10 animate-spin text-slate-900" />
    </div>
  ),
  component: CheckoutPage,
});

function CheckoutPage() {
  const order_idRoute = Route.useSearch();
  const { t } = useI18n();

  return (
    <Switch
      fallback={<CheckoutPageContent orderId={order_idRoute().order_id!} />}
    >
      <Match when={!order_idRoute().order_id}>
        {
          <CheckoutMessage
            title={t("shop.checkoutPage.unavailable")}
            to="/cart"
          />
        }
      </Match>
      <Match when={!env.VITE_STRIPE_PUBLISHABLE_KEY || !stripePromise}>
        {
          <CheckoutMessage
            title={t("shop.checkoutPage.stripeNotConfigured")}
            description={t("shop.checkoutPage.stripeNotConfiguredDescription")}
            to="/cart"
          />
        }
      </Match>
    </Switch>
  );
}

function CheckoutPageContent(props: { orderId: string }) {
  const { t } = useI18n();
  const checkoutResultQuery = useQuery(() =>
    shopCheckoutOrderQueryOptions(props.orderId),
  );

  const readyCheckout = () => {
    const result = checkoutResultQuery.data;
    if (
      !result.success ||
      !result.order ||
      !result.clientSecret ||
      !result.customerEmail
    )
      return;
    return {
      order: result.order,
      clientSecret: result.clientSecret,
      customerEmail: result.customerEmail,
    };
  };

  return (
    <Show
      when={readyCheckout()}
      fallback={
        <CheckoutMessage
          title={t("shop.checkoutPage.unableToLoad")}
          description={
            checkoutResultQuery.data.error
              ? checkoutResultQuery.data.error
              : t("shop.checkoutPage.returnToCartAndTryAgain")
          }
          to="/cart"
        />
      }
    >
      {(checkout) => (
        <div class="shop-shell py-12 sm:py-16">
          <div class="mb-10">
            <nav class="mb-6 flex items-center gap-4 text-xs text-muted-foreground">
              <Link
                to="/cart"
                class="inline-flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <ArrowLeft class="size-3.5" />
                {t("shop.cart.title")}
              </Link>
              <span>/</span>
              <span aria-current="step" class="text-foreground">
                {t("shop.checkoutPage.payment")}
              </span>
            </nav>
            <h1 class="mt-3 text-4xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
              {t("shop.checkoutPage.title")}
            </h1>
          </div>

          <div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)] lg:gap-20">
            <div class="min-w-0">
              <div class="mb-7 flex items-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole class="h-4 w-4" />
                {t("shop.checkoutPage.encryptedByStripe")}
              </div>

              <CheckoutPaymentForm
                stripe={stripePromise!}
                options={{
                  clientSecret: checkout().clientSecret,
                  appearance: {
                    theme: "stripe",
                    variables: {
                      borderRadius: "2px",
                      colorPrimary: "#20201e",
                      colorText: "#20201e",
                      colorTextSecondary: "#77766f",
                      colorDanger: "#dc2626",
                      colorBackground: "#faf9f6",
                      fontFamily: "Arial, sans-serif",
                      fontSizeBase: "15px",
                      spacingUnit: "4px",
                    },
                    rules: {
                      ".Input": {
                        borderColor: "#d8d6d0",
                        boxShadow: "none",
                      },
                      ".Input:focus": {
                        borderColor: "#20201e",
                        boxShadow: "0 0 0 1px #20201e",
                      },
                      ".Label": {
                        color: "#484740",
                        fontWeight: "500",
                      },
                    },
                  },
                }}
                orderId={checkout().order.id}
                customerEmail={checkout().customerEmail}
                totalAmount={checkout().order.totalAmount}
              />
            </div>
            <aside class="lg:sticky lg:top-28">
              <OrderSnapshot order={checkout().order} />
            </aside>
          </div>
        </div>
      )}
    </Show>
  );
}
