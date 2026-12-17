import Minus from "@lucide/solid/icons/minus";
import Plus from "@lucide/solid/icons/plus";
import X from "@lucide/solid/icons/x";
import { useMutation, useQueryClient } from "@tanstack/solid-query";
import { Link, useNavigate } from "@tanstack/solid-router";
import { createMemo } from "solid-js";
import { toast } from "solid-sonner";

import { useI18n } from "@/lib/i18n";
import { shopQueryKeys } from "@/lib/shop/query-options";
import { formatPrice } from "@/lib/utils";
import {
  createCheckoutPaymentIntent,
  removeFromCart,
  updateCartItemQuantity,
} from "@/server/shop/cart";

export interface CartItemView {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  colorName?: string | null;
  editionValue?: string | null;
}

interface UseCartActionsOptions {
  onCheckoutSuccess?: () => void;
}

export function useCartActions({
  onCheckoutSuccess,
}: UseCartActionsOptions = {}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useI18n();

  const removeItemMutation = useMutation(() => ({
    mutationFn: async (cartItemId: string) => {
      const result = await removeFromCart({ data: cartItemId });
      if (!result.success) throw new Error(result.error);
      return result;
    },
    onSuccess: () => {
      toast.success(t("shop.cart.removedToast"));
      queryClient.invalidateQueries({ queryKey: shopQueryKeys.cart() });
    },
    onError: () => {
      toast.error(t("shop.cart.removeErrorToast"));
    },
  }));

  const updateQuantityMutation = useMutation(() => ({
    mutationFn: async ({
      cartItemId,
      quantity,
    }: {
      cartItemId: string;
      quantity: number;
    }) => {
      const result = await updateCartItemQuantity({
        data: { cartItemId, quantity },
      });
      if (!result.success) throw new Error(result.error);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: shopQueryKeys.cart() });
    },
    onError: () => {
      toast.error(t("shop.cart.updateErrorToast"));
    },
  }));

  const checkoutMutation = useMutation(() => ({
    mutationFn: () => createCheckoutPaymentIntent(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: shopQueryKeys.cart() });
      onCheckoutSuccess?.();
      navigate({
        to: "/checkout",
        search: {
          order_id: data.orderId,
        },
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : t("shop.cart.checkoutErrorToast"),
      );
    },
  }));

  const removeItem = (itemId: string) => removeItemMutation.mutate(itemId);
  const setQuantity = (item: CartItemView, quantity: number) => {
    if (quantity < 1) {
      removeItem(item.id);
      return;
    }

    updateQuantityMutation.mutate({
      cartItemId: item.id,
      quantity,
    });
  };

  return {
    checkout: () => checkoutMutation.mutate(),
    get isCheckingOut() {
      return checkoutMutation.isPending;
    },
    get isMutating() {
      return (
        removeItemMutation.isPending ||
        updateQuantityMutation.isPending ||
        checkoutMutation.isPending
      );
    },
    removeItem,
    setQuantity,
  };
}

interface CartLineItemProps {
  item: CartItemView;
  isMutating: boolean;
  onClose?: () => void;
  onRemove: (itemId: string) => void;
  onQuantityChange: (item: CartItemView, quantity: number) => void;
  variant?: "page" | "sheet";
}

export function CartLineItem(props: CartLineItemProps) {
  const { t } = useI18n();
  const isSheet = createMemo(() => (props.variant ?? "page") === "sheet");
  const itemClasses = "flex gap-4 border-b border-border py-6 sm:gap-6";
  const imageClasses = createMemo(() =>
    isSheet()
      ? "h-32 w-24 bg-secondary object-cover"
      : "h-36 w-24 bg-secondary object-cover sm:h-44 sm:w-36",
  );
  const quantityButtonClasses =
    "flex size-9 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-35";

  const content = createMemo(() => (
    <>
      <Link
        to="/product/$id"
        params={{ id: props.item.productId }}
        onClick={props.onClose}
        class="shrink-0"
      >
        <img
          src={props.item.image}
          alt={props.item.name}
          class={imageClasses()}
        />
      </Link>

      <div class="flex min-w-0 flex-1 flex-col justify-between py-1">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <Link
              to="/product/$id"
              params={{ id: props.item.productId }}
              onClick={props.onClose}
              class="block text-sm font-medium leading-6 text-foreground transition-colors hover:text-muted-foreground sm:text-base"
            >
              {props.item.name}
            </Link>
            <p class="mt-1 text-xs text-slate-400">
              {props.item.colorName
                ? props.item.colorName
                : t("shop.cart.standard")}
              {props.item.editionValue ? ` / ${props.item.editionValue}` : ""}
            </p>
            {isSheet() ? (
              <p class="mt-2 text-sm font-medium text-slate-900">
                {formatPrice(props.item.price)}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => props.onRemove(props.item.id)}
            disabled={props.isMutating}
            class="-mr-2 -mt-2 flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive disabled:opacity-35"
            aria-label={t("shop.cart.removeLabel", { name: props.item.name })}
          >
            <X class="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div class="mt-4 flex items-center justify-between gap-3">
          <div class="inline-flex items-center border border-border">
            <button
              type="button"
              onClick={() =>
                props.onQuantityChange(props.item, props.item.quantity - 1)
              }
              disabled={props.isMutating}
              class={quantityButtonClasses}
              aria-label={t("shop.cart.decreaseLabel", {
                name: props.item.name,
              })}
            >
              <Minus class="h-3 w-3" />
            </button>
            <span class="w-7 text-center text-sm font-semibold tabular-nums text-slate-900">
              {props.item.quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                props.onQuantityChange(props.item, props.item.quantity + 1)
              }
              disabled={props.isMutating || props.item.quantity >= 99}
              class={quantityButtonClasses}
              aria-label={t("shop.cart.increaseLabel", {
                name: props.item.name,
              })}
            >
              <Plus class="h-3 w-3" />
            </button>
          </div>

          <span class="text-sm font-semibold tabular-nums text-slate-900">
            {formatPrice(props.item.price * props.item.quantity)}
          </span>
        </div>
      </div>
    </>
  ));

  return (
    <article
      class={itemClasses}
      aria-busy={props.isMutating ? "true" : "false"}
    >
      {content()}
    </article>
  );
}
