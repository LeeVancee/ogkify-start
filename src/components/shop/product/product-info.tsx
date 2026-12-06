import Minus from "@lucide/solid/icons/minus";
import Plus from "@lucide/solid/icons/plus";
import { useQueryClient } from "@tanstack/solid-query";
import { useNavigate } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { toast } from "solid-sonner";

import { Button } from "@/components/ui/button";
import { useSessionQuery } from "@/lib/auth-hooks";
import { useI18n } from "@/lib/i18n";
import { shopQueryKeys } from "@/lib/shop/query-options";
import { formatPrice } from "@/lib/utils";

interface ProductColor {
  id: string;
  name: string;
  value: string;
}

interface ProductSize {
  id: string;
  name: string;
  value: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  colors: Array<ProductColor>;
  sizes: Array<ProductSize>;
  images: Array<string>;
}

interface ProductInfoProps {
  product: Product;
  addToCartAction: (
    formData: FormData,
  ) => Promise<{ success: boolean; error?: string; message?: string }>;
}

export function ProductInfo(props: ProductInfoProps) {
  const { t, locale } = useI18n();
  const sessionState = useSessionQuery();
  const navigate = useNavigate();

  if (props.product.images.length === 0) {
    throw new Error(
      `Product images are missing for product ${props.product.id}`,
    );
  }

  const [activeImage, setActiveImage] = createSignal(0);
  const [quantity, setQuantity] = createSignal(1);
  const [selectedColor, setSelectedColor] = createSignal(
    props.product.colors[0]?.id ?? "",
  );
  const [selectedSize, setSelectedSize] = createSignal(
    props.product.sizes[0]?.id ?? "",
  );
  const [isSubmitting, setIsSubmitting] = createSignal(false);
  const queryClient = useQueryClient();

  const handleAddToCart = async () => {
    if (!sessionState.session) {
      await navigate({
        to: "/login",
        search: { redirect: `/product/${props.product.id}` },
      });
      return;
    }
    const formData = new FormData();
    formData.append("productId", props.product.id);
    formData.append("quantity", quantity().toString());

    if (selectedColor()) {
      formData.append("colorId", selectedColor());
    }

    if (selectedSize()) {
      formData.append("sizeId", selectedSize());
    }

    setIsSubmitting(true);

    const result = await props
      .addToCartAction(formData)
      .catch((error: unknown) => ({
        success: false,
        error:
          error instanceof Error
            ? error.message
            : t("shop.productDetail.addToCartFailed"),
        message: undefined,
      }));

    if (result.success) {
      queryClient.invalidateQueries({ queryKey: shopQueryKeys.cart() });
      toast.success(t("shop.productDetail.addedToCart"));
    } else {
      toast.error(result.error || t("shop.productDetail.addToCartFailed"));
    }
    setIsSubmitting(false);
  };

  return (
    <>
      <div class="space-y-3">
        <div class="product-photo aspect-[4/5] overflow-hidden">
          <img
            src={props.product.images[activeImage()]}
            alt={props.product.name}
            class="h-full w-full object-cover"
          />
        </div>
        {props.product.images.length > 1 ? (
          <div class="flex gap-2.5 overflow-x-auto pb-2">
            {props.product.images.map((image, index) => (
              <button
                aria-label={`${props.product.name} — ${index + 1}`}
                aria-pressed={activeImage() === index ? "true" : "false"}
                type="button"
                onClick={() => setActiveImage(index)}
                class={
                  activeImage() === index
                    ? "h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-slate-900 cursor-pointer"
                    : "h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-transparent opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                }
              >
                <img
                  src={image}
                  alt={props.product.name}
                  class="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div class="flex flex-col self-start lg:sticky lg:top-28 lg:py-6">
        <span class="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          {props.product.category}
        </span>
        <h1 class="text-3xl font-medium leading-snug tracking-tight text-slate-900 sm:text-4xl">
          {props.product.name}
        </h1>
        <div class="mt-5 border-b border-border pb-7 text-xl font-medium text-slate-900">
          {formatPrice(props.product.price)}
        </div>
        <p class="mt-5 line-clamp-3 text-sm leading-relaxed text-slate-500">
          {props.product.description}
        </p>

        <a
          href="#product-details"
          class="mt-3 w-fit text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("shop.productDetail.details")}
        </a>

        {props.product.colors.length > 0 ? (
          <div class="mt-8">
            <h3 class="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
              {t("shop.productDetail.color")}
            </h3>
            <div class="flex flex-wrap gap-2">
              {props.product.colors.map((color) => (
                <button
                  aria-pressed={selectedColor() === color.id ? "true" : "false"}
                  type="button"
                  onClick={() => setSelectedColor(color.id)}
                  class={
                    selectedColor() === color.id
                      ? "rounded-lg border-2 border-slate-900 bg-slate-900 px-4 py-2 text-sm font-medium text-white cursor-pointer"
                      : "rounded-lg border-2 border-slate-200 px-4 py-2 text-sm text-slate-700 transition-colors hover:border-slate-400 cursor-pointer"
                  }
                >
                  {color.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {props.product.sizes.length > 0 ? (
          <div class="mt-6">
            <h3 class="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
              {t("shop.productDetail.size")}
            </h3>
            <div class="flex flex-wrap gap-2">
              {props.product.sizes.map((size) => (
                <button
                  aria-pressed={selectedSize() === size.id ? "true" : "false"}
                  type="button"
                  onClick={() => setSelectedSize(size.id)}
                  class={
                    selectedSize() === size.id
                      ? "h-10 min-w-12 rounded-lg border-2 border-slate-900 bg-slate-900 px-3 text-sm font-medium text-white cursor-pointer"
                      : "h-10 min-w-12 rounded-lg border-2 border-slate-200 px-3 text-sm text-slate-700 transition-colors hover:border-slate-400 cursor-pointer"
                  }
                >
                  {size.value}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div class="mt-8 flex items-center gap-4">
          <div class="flex items-center gap-3">
            <button
              type="button"
              aria-label={t("shop.cart.decreaseLabel", {
                name: props.product.name,
              })}
              disabled={quantity() <= 1 || isSubmitting()}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-900 cursor-pointer"
            >
              <Minus class="h-3.5 w-3.5" />
            </button>
            <span class="w-8 text-center text-sm font-semibold tabular-nums text-slate-900">
              {quantity()}
            </span>
            <button
              type="button"
              aria-label={t("shop.cart.increaseLabel", {
                name: props.product.name,
              })}
              disabled={quantity() >= 99 || isSubmitting()}
              onClick={() => setQuantity((value) => Math.min(99, value + 1))}
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-900 cursor-pointer"
            >
              <Plus class="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={isSubmitting()}
            class="h-12 flex-1 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting()
              ? t("shop.productDetail.adding")
              : !sessionState.session
                ? locale() === "en"
                  ? "Sign in to add to bag"
                  : locale() === "zh-CN"
                    ? "登录后加入购物袋"
                    : "登入後加入購物袋"
                : t("shop.productDetail.addToCart")}
          </Button>
        </div>
        <p class="mt-6 border-t border-border pt-5 text-xs leading-6 text-muted-foreground">
          {t("shop.productDetail.optionsNote")}
        </p>
      </div>
    </>
  );
}
