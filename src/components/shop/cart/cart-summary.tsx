import ArrowRight from "@lucide/solid/icons/arrow-right";
import Loader2 from "@lucide/solid/icons/loader-circle";
import { createMemo } from "solid-js";

import { useI18n } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";

import { SecurePaymentNote } from "./secure-payment-note";

interface CartSummaryProps {
  subtotal: number;
  isCheckingOut: boolean;
  isUpdating?: boolean;
  onCheckout: () => void;
  variant?: "page" | "sheet";
}

export function CartSummary(props: CartSummaryProps) {
  const { t } = useI18n();
  const isSheet = createMemo(() => (props.variant ?? "page") === "sheet");
  return (
    <div
      class={
        isSheet()
          ? ""
          : "h-fit border-t-2 border-foreground bg-secondary/60 p-6 sm:p-8 lg:sticky lg:top-28"
      }
    >
      {!isSheet() ? (
        <h2 class="mb-8 text-lg font-medium tracking-tight text-foreground">
          {t("shop.cart.orderSummary")}
        </h2>
      ) : null}
      <div class="space-y-3 text-sm">
        <div class="flex justify-between text-slate-500">
          <span>{t("shop.cart.subtotal")}</span>
          <span class="tabular-nums font-medium text-slate-900">
            {formatPrice(props.subtotal)}
          </span>
        </div>
        <div class="flex justify-between text-slate-500">
          <span>{t("shop.cart.shipping")}</span>
          <span class="font-medium text-slate-900">{t("shop.cart.free")}</span>
        </div>
        <div class="flex items-baseline justify-between border-t border-border pt-5 text-foreground">
          <span class="font-semibold">{t("shop.cart.total")}</span>
          <span class="text-2xl font-medium tracking-tight tabular-nums">
            {formatPrice(props.subtotal)}
          </span>
        </div>
      </div>
      {!isSheet() ? (
        <>
          <button
            type="button"
            onClick={props.onCheckout}
            disabled={props.isCheckingOut || (props.isUpdating ?? false)}
            class="commerce-primary mt-7 w-full"
          >
            {props.isCheckingOut
              ? t("shop.cart.processing")
              : t("shop.cart.proceedToCheckout")}
            {props.isCheckingOut ? (
              <Loader2 class="size-4 animate-spin" />
            ) : (
              <ArrowRight class="size-4" />
            )}
          </button>
          <div class="mt-4">
            <SecurePaymentNote />
          </div>
        </>
      ) : null}
    </div>
  );
}
