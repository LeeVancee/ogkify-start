import ArrowRight from "@lucide/solid/icons/arrow-right";
import Loader2 from "@lucide/solid/icons/loader-circle";
import LockKeyhole from "@lucide/solid/icons/lock-keyhole";
import type {
  Stripe,
  StripeElements,
  StripeElementsOptionsClientSecret,
} from "@stripe/stripe-js";
import { createEffect, createSignal } from "solid-js";
import { toast } from "solid-sonner";

import { CheckoutSection } from "@/components/shop/checkout/checkout-section";
import { useI18n } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";
import { updateCheckoutOrderDetails } from "@/server/shop/orders";

export function CheckoutPaymentForm(props: {
  stripe: PromiseLike<Stripe | null>;
  options: StripeElementsOptionsClientSecret;
  orderId: string;
  customerEmail: string;
  totalAmount: number;
}) {
  const { t } = useI18n();
  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const [ready, setReady] = createSignal<{
    stripe: Stripe;
    elements: StripeElements;
  }>();
  let email = props.customerEmail;
  let contactHost!: HTMLDivElement;
  let addressHost!: HTMLDivElement;
  let paymentHost!: HTMLDivElement;

  createEffect(
    () => ({
      stripe: props.stripe,
      options: props.options,
      email: props.customerEmail,
    }),
    ({ stripe, options, email: initialEmail }) => {
      let disposed = false;
      let destroy: (() => void) | undefined;
      setReady(undefined);
      email = initialEmail;

      void Promise.resolve(stripe)
        .then((client) => {
          if (!client || disposed) return;
          const elements = client.elements(options);
          const contact = elements.create("linkAuthentication", {
            defaultValues: { email: initialEmail },
          });
          const address = elements.create("address", {
            mode: "shipping",
            allowedCountries: ["CN", "US", "CA", "JP", "SG", "HK", "TW", "MO"],
            autocomplete: { mode: "automatic" },
            display: { name: "full" },
            defaultValues: { address: { country: "US" } },
            fields: { phone: "always" },
            validation: { phone: { required: "always" } },
          });
          const payment = elements.create("payment", {
            defaultValues: { billingDetails: { email: initialEmail } },
            layout: { type: "tabs", defaultCollapsed: false },
          });
          destroy = () => {
            contact.destroy();
            address.destroy();
            payment.destroy();
          };
          contact.on("change", (event) => {
            email = event.value.email;
          });
          payment.on("ready", () => setReady({ stripe: client, elements }));
          payment.on("loaderror", (event) => {
            toast.error(
              event.error.message ??
                t("shop.checkoutPage.paymentProcessFailed"),
            );
          });
          contact.mount(contactHost);
          address.mount(addressHost);
          payment.mount(paymentHost);
        })
        .catch(() => {
          if (!disposed)
            toast.error(t("shop.checkoutPage.paymentProcessFailed"));
        });

      return () => {
        disposed = true;
        destroy?.();
      };
    },
  );

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    const payment = ready();
    if (!payment) return;
    const { stripe, elements } = payment;

    const addressElement = elements.getElement("address");

    if (!addressElement) {
      toast.error(t("shop.checkoutPage.shippingAddressNotReady"));
      return;
    }

    setIsSubmitting(true);

    void (async () => {
      const addressResult = await addressElement.getValue();

      if (!addressResult.complete) {
        toast.error(t("shop.checkoutPage.completeShippingAddress"));
        return;
      }

      const saveResult = await updateCheckoutOrderDetails({
        data: {
          orderId: props.orderId,
          shippingAddress: formatAddress(addressResult.value),
          phone: addressResult.value.phone || undefined,
        },
      });

      if (!saveResult.success) {
        throw new Error(
          saveResult.error || t("shop.checkoutPage.saveShippingFailed"),
        );
      }

      const confirmResult = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success?order_id=${props.orderId}`,
          payment_method_data: {
            billing_details: {
              email: email || undefined,
              name: addressResult.value.name || undefined,
              phone: addressResult.value.phone || undefined,
              address: {
                line1: addressResult.value.address.line1 || undefined,
                line2: addressResult.value.address.line2 || undefined,
                city: addressResult.value.address.city || undefined,
                state: addressResult.value.address.state || undefined,
                postal_code:
                  addressResult.value.address.postal_code || undefined,
                country: addressResult.value.address.country || undefined,
              },
            },
          },
          shipping: {
            name: addressResult.value.name,
            phone: addressResult.value.phone || undefined,
            address: {
              line1: addressResult.value.address.line1 || "",
              line2: addressResult.value.address.line2 || undefined,
              city: addressResult.value.address.city || undefined,
              state: addressResult.value.address.state || undefined,
              postal_code: addressResult.value.address.postal_code || undefined,
              country: addressResult.value.address.country || "",
            },
          },
        },
      });

      if (confirmResult.error) {
        throw new Error(
          confirmResult.error.message ||
            t("shop.checkoutPage.paymentConfirmFailed"),
        );
      }
    })()
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : t("shop.checkoutPage.paymentProcessFailed"),
        );
      })
      .finally(() => setIsSubmitting(false));
  }

  return (
    <form onSubmit={handleSubmit} class="space-y-7">
      <CheckoutSection step="01" title={t("shop.checkoutPage.contact")}>
        <div
          ref={(element) => {
            contactHost = element;
          }}
        />
      </CheckoutSection>

      <CheckoutSection step="02" title={t("shop.checkoutPage.shippingAddress")}>
        <div
          ref={(element) => {
            addressHost = element;
          }}
        />
      </CheckoutSection>

      <CheckoutSection step="03" title={t("shop.checkoutPage.payment")}>
        <div
          ref={(element) => {
            paymentHost = element;
          }}
        />
      </CheckoutSection>

      <button
        type="submit"
        disabled={!ready() || isSubmitting()}
        class="commerce-primary w-full"
      >
        {isSubmitting() ? (
          <>
            <Loader2 class="mr-2 h-4 w-4 animate-spin" />
            {t("shop.cart.processing")}
          </>
        ) : (
          <>
            <span class="flex items-center gap-2">
              <LockKeyhole class="size-4" />
              {t("shop.checkoutPage.paySecurely")}
            </span>
            <span class="flex items-center gap-3 tabular-nums">
              {formatPrice(props.totalAmount)}
              <ArrowRight class="size-4" />
            </span>
          </>
        )}
      </button>
    </form>
  );
}

function formatAddress(value: {
  name?: string | null;
  address: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  };
}) {
  const address = value.address;
  const parts = [
    value.name,
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ];

  return parts.filter((part) => part && part.trim().length > 0).join(", ");
}
