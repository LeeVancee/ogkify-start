import { createServerFn } from "@tanstack/solid-start";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { cartItems, carts } from "@/db/schema";
import { fromUsdCents, MAX_CART_QUANTITY } from "@/lib/commerce";

import { getSession } from "../getSession";
import { createCheckoutOrderPayment } from "../order-payment";

const cartItemInputSchema = z.object({
  variantId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(MAX_CART_QUANTITY),
});
const cartItemIdSchema = z.uuid();
const updateCartQuantitySchema = z.object({
  cartItemId: z.uuid(),
  quantity: z.number().int().min(1).max(MAX_CART_QUANTITY),
});

export const handleAddToCartFormAction = createServerFn({ method: "POST" })
  .validator((formData: FormData) =>
    cartItemInputSchema.parse({
      variantId: formData.get("variantId"),
      quantity: formData.get("quantity"),
    }),
  )
  .handler(async ({ data }) => {
    const session = await getSession();
    if (!session?.user.id) {
      return { error: "user not logged in, please login", success: false };
    }
    const userId = session.user.id;
    const variant = await db.query.productVariants.findFirst({
      where: { id: data.variantId, isActive: true },
      with: { product: { columns: { isArchived: true } } },
    });
    if (!variant || variant.product.isArchived) {
      return { success: false, error: "Please select a valid product option" };
    }

    await db
      .insert(carts)
      .values({ userId })
      .onConflictDoNothing({ target: carts.userId });
    const cart = await db.query.carts.findFirst({ where: { userId } });
    if (!cart) throw new Error("Cart could not be created");

    const nextQuantity = sql`${cartItems.quantity} + ${data.quantity}`;
    const [addedItem] = await db
      .insert(cartItems)
      .values({
        cartId: cart.id,
        variantId: variant.id,
        quantity: data.quantity,
      })
      .onConflictDoUpdate({
        target: [cartItems.cartId, cartItems.variantId],
        set: { quantity: nextQuantity, updatedAt: new Date() },
        setWhere: sql`${nextQuantity} <= ${MAX_CART_QUANTITY}`,
      })
      .returning({ id: cartItems.id });

    if (!addedItem) {
      return {
        success: false,
        error: `quantity cannot exceed ${MAX_CART_QUANTITY}`,
      };
    }
    return { success: true, message: "product added to cart" };
  });

export const getUserCart = createServerFn().handler(async () => {
  const session = await getSession();

  if (!session?.user.id) {
    return { items: [], totalItems: 0 };
  }

  const cart = await db.query.carts.findFirst({
    where: { userId: session.user.id },
    with: {
      items: {
        with: {
          variant: {
            with: {
              product: {
                with: { images: { orderBy: { position: "asc" }, limit: 1 } },
              },
              color: true,
              edition: true,
            },
          },
        },
      },
    },
  });

  if (!cart || !cart.items.length) {
    return { items: [], totalItems: 0 };
  }

  const formattedItems = cart.items.map(({ id, variant, quantity }) => ({
    id,
    productId: variant.productId,
    name: variant.product.name,
    price: fromUsdCents(variant.product.priceCents),
    quantity,
    image: variant.product.images[0]?.url ?? "/product-placeholder.svg",
    colorId: variant.colorId,
    colorName: variant.color?.name ?? null,
    colorValue: variant.color?.value ?? null,
    editionId: variant.editionId,
    editionName: variant.edition?.name ?? null,
    editionValue: variant.edition?.value ?? null,
  }));

  return {
    items: formattedItems,
    totalItems: formattedItems.reduce((sum, item) => sum + item.quantity, 0),
  };
});

export const removeFromCart = createServerFn({ method: "POST" })
  .validator((cartItemId: string) => cartItemIdSchema.parse(cartItemId))
  .handler(async ({ data: cartItemId }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { error: "user not logged in", success: false };
    }

    const cartItem = await db.query.cartItems.findFirst({
      where: { id: cartItemId },
      with: {
        cart: true,
      },
    });

    if (!cartItem || cartItem.cart.userId !== session.user.id) {
      return {
        error: "no permission to operate this cart item",
        success: false,
      };
    }

    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));

    return { success: true, message: "product removed from cart" };
  });

export const updateCartItemQuantity = createServerFn({ method: "POST" })
  .validator((params: { cartItemId: string; quantity: number }) =>
    updateCartQuantitySchema.parse(params),
  )
  .handler(async ({ data: { cartItemId, quantity } }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { error: "user not logged in", success: false };
    }

    const cartItem = await db.query.cartItems.findFirst({
      where: { id: cartItemId },
      with: {
        cart: true,
      },
    });

    if (!cartItem || cartItem.cart.userId !== session.user.id) {
      return {
        error: "no permission to operate this cart item",
        success: false,
      };
    }

    await db
      .update(cartItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, cartItemId));

    return { success: true, message: "cart updated" };
  });

export const createCheckoutPaymentIntent = createServerFn({
  method: "POST",
}).handler(async () => {
  const session = await getSession();

  if (!session?.user.id) {
    throw new Error("Must be logged in to checkout");
  }

  return createCheckoutOrderPayment(session.user.id);
});
