import { format } from "date-fns";
import { and, eq, inArray, sql } from "drizzle-orm";
import type Stripe from "stripe";

import { db } from "@/db";
import { cartItems, orderItems, orders } from "@/db/schema";
import { MAX_MONEY_CENTS } from "@/lib/commerce";
import { stripe } from "@/lib/stripe";

export async function createCheckoutOrderPayment(userId: string) {
  const cart = await getRequiredUserCart(userId);
  const order = await createUnpaidOrderFromCart(cart);
  const payment = await createOrReusePaymentForOrder(order);

  return {
    clientSecret: payment.clientSecret,
    orderId: order.id,
  };
}

export async function prepareExistingOrderPayment(
  orderId: string,
  userId: string,
) {
  const order = await getRequiredUnpaidOrder(orderId, userId);
  return createOrReusePaymentForOrder(order);
}

export async function getCheckoutOrderPayment(orderId: string, userId: string) {
  const order = await getRequiredUnpaidOrder(orderId, userId);

  if (!order.paymentIntent || !order.paymentIntent.startsWith("pi_")) {
    throw new Error("Payment has not been initialized");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(
    order.paymentIntent,
  );

  if (!paymentIntent.client_secret) {
    throw new Error("Payment client secret is unavailable");
  }

  return {
    clientSecret: paymentIntent.client_secret,
    order,
  };
}

export async function applyStripeWebhookEvent(event: Stripe.Event) {
  switch (event.type) {
    case "payment_intent.succeeded":
      await markOrderPaidFromPaymentIntent(
        event.data.object as Stripe.PaymentIntent,
      );
      return;
    case "checkout.session.completed":
      await markOrderPaidFromCheckoutSession(
        event.data.object as Stripe.Checkout.Session,
      );
      return;
    case "payment_intent.payment_failed":
      await markOrderPaymentFailed(event.data.object as Stripe.PaymentIntent);
      return;
    case "charge.refunded":
      await markOrderRefunded(event.data.object as Stripe.Charge);
      return;
    default:
      return;
  }
}

export async function synchronizePaidOrder(orderId: string, userId: string) {
  const order = await db.query.orders.findFirst({
    where: { id: orderId, userId },
    with: { items: true },
  });

  if (!order) {
    throw new Error(`Order ${orderId} not found`);
  }

  if (order.paymentStatus === "PAID") {
    return order;
  }

  if (!order.paymentIntent || !order.paymentIntent.startsWith("pi_")) {
    return order;
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(
    order.paymentIntent,
  );

  if (paymentIntent.status !== "succeeded") {
    return order;
  }

  await markOrderPaidFromPaymentIntent(paymentIntent);

  const updatedOrder = await db.query.orders.findFirst({
    where: { id: orderId },
    with: { items: true },
  });

  if (!updatedOrder) {
    throw new Error(`Order ${orderId} not found after payment sync`);
  }

  return updatedOrder;
}

function generateOrderNumber() {
  const now = new Date();
  const datePart = format(now, "yyyyMMddHHmmss");
  const randomPart = String(Math.floor(Math.random() * 1000000)).padStart(
    6,
    "0",
  );
  return `${datePart}${randomPart}`;
}

async function getRequiredUserCart(userId: string) {
  const cart = await db.query.carts.findFirst({
    where: { userId },
    with: {
      items: {
        with: {
          variant: {
            with: {
              product: {
                with: { images: { orderBy: { position: "asc" }, limit: 1 } },
              },
              color: { columns: { name: true, value: true } },
              edition: { columns: { name: true, value: true } },
            },
          },
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) throw new Error("Cart is empty");
  if (
    cart.items.some(
      ({ variant }) => !variant.isActive || variant.product.isArchived,
    )
  ) {
    throw new Error(
      "A product in your cart is no longer available. Remove it before checkout.",
    );
  }
  return cart;
}

async function createUnpaidOrderFromCart(
  cart: Awaited<ReturnType<typeof getRequiredUserCart>>,
) {
  const items = cart.items.map(({ variant, quantity }) => ({
    variantId: variant.id,
    productName: variant.product.name,
    imageUrl: variant.product.images[0]?.url ?? null,
    color: variant.color,
    edition: variant.edition,
    unitPriceCents: variant.product.priceCents,
    quantity,
  }));
  const totalCents = items.reduce(
    (total, item) => total + item.unitPriceCents * item.quantity,
    0,
  );
  if (totalCents > MAX_MONEY_CENTS) throw new Error("Order total is too large");

  return db.transaction(async (tx) => {
    const customer = await tx.query.user.findFirst({
      where: { id: cart.userId },
      columns: { name: true, email: true },
    });
    if (!customer) throw new Error("Customer not found");

    const [order] = await tx
      .insert(orders)
      .values({
        userId: cart.userId,
        orderNumber: generateOrderNumber(),
        customerName: customer.name,
        customerEmail: customer.email,
        totalCents,
      })
      .returning();

    await tx
      .insert(orderItems)
      .values(items.map((item) => ({ ...item, orderId: order.id })));
    return order;
  });
}

async function getRequiredUnpaidOrder(orderId: string, userId: string) {
  const order = await db.query.orders.findFirst({
    where: {
      id: orderId,
      userId,
      status: "PENDING",
      paymentStatus: { in: ["UNPAID", "FAILED"] },
    },
    with: { items: true },
  });

  if (!order) {
    throw new Error("Order not found or already paid");
  }

  return order;
}

async function createOrReusePaymentForOrder(order: {
  id: string;
  orderNumber: string;
  paymentIntent: string | null;
  totalCents: number;
  currency: string;
  userId: string;
}) {
  const paymentIntent = await createOrReusePaymentIntent({
    existingPaymentIntentId: order.paymentIntent,
    amount: order.totalCents,
    currency: order.currency,
    orderId: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
  });

  if (!paymentIntent.client_secret) {
    throw new Error("Payment client secret is unavailable");
  }

  await db
    .update(orders)
    .set({
      paymentMethod: "Stripe",
      paymentIntent: paymentIntent.id,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, order.id));

  return {
    clientSecret: paymentIntent.client_secret,
    orderId: order.id,
  };
}

async function createOrReusePaymentIntent({
  existingPaymentIntentId,
  amount,
  currency,
  orderId,
  orderNumber,
  userId,
}: {
  existingPaymentIntentId: string | null;
  amount: number;
  currency: string;
  orderId: string;
  orderNumber: string;
  userId: string;
}) {
  if (existingPaymentIntentId?.startsWith("pi_")) {
    const existingPaymentIntent = await stripe.paymentIntents.retrieve(
      existingPaymentIntentId,
    );

    if (
      existingPaymentIntent.status !== "succeeded" &&
      existingPaymentIntent.status !== "canceled"
    ) {
      if (existingPaymentIntent.amount !== amount) {
        return stripe.paymentIntents.update(existingPaymentIntent.id, {
          amount,
        });
      }

      return existingPaymentIntent;
    }
  }

  return stripe.paymentIntents.create({
    amount,
    currency,
    automatic_payment_methods: {
      enabled: true,
    },
    description: `Order ${orderNumber}`,
    metadata: {
      orderId,
      userId,
    },
  });
}

async function markOrderPaidFromPaymentIntent(
  paymentIntent: Stripe.PaymentIntent,
) {
  const orderId = paymentIntent.metadata?.orderId;

  if (!orderId) {
    throw new Error("Order ID not found in payment intent metadata");
  }

  const existingOrder = await db.query.orders.findFirst({
    where: { id: orderId },
    columns: {
      id: true,
      paymentIntent: true,
    },
  });

  if (!existingOrder) {
    throw new Error(`Order ${orderId} not found for payment completion`);
  }

  if (
    existingOrder.paymentIntent &&
    existingOrder.paymentIntent !== paymentIntent.id &&
    !existingOrder.paymentIntent.startsWith("cs_")
  ) {
    throw new Error(`Payment intent mismatch for order ${orderId}`);
  }

  const charge = paymentIntent.latest_charge
    ? typeof paymentIntent.latest_charge === "string"
      ? await stripe.charges.retrieve(paymentIntent.latest_charge)
      : paymentIntent.latest_charge
    : null;

  await completePaidOrder(orderId, {
    paymentIntent: paymentIntent.id,
    phone:
      paymentIntent.shipping?.phone ||
      charge?.billing_details?.phone ||
      undefined,
    shippingAddress:
      formatStripeAddress(paymentIntent.shipping?.address) || undefined,
  });
}

async function markOrderPaidFromCheckoutSession(
  session: Stripe.Checkout.Session,
) {
  const orderId = session.metadata?.orderId;

  if (!orderId) {
    throw new Error("Order ID not found in checkout session metadata");
  }

  const existingOrder = await db.query.orders.findFirst({
    where: { id: orderId },
    columns: {
      id: true,
      paymentIntent: true,
    },
  });

  if (!existingOrder) {
    throw new Error(`Order ${orderId} not found for checkout completion`);
  }

  const sessionPaymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : null;

  if (
    existingOrder.paymentIntent &&
    existingOrder.paymentIntent !== session.id &&
    existingOrder.paymentIntent !== sessionPaymentIntentId
  ) {
    throw new Error(`Checkout session mismatch for order ${orderId}`);
  }

  if (session.payment_status !== "paid") return;
  await completePaidOrder(orderId, {
    paymentIntent: sessionPaymentIntentId,
    phone: session.customer_details?.phone || undefined,
  });
}

async function markOrderPaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata?.orderId;

  if (!orderId) {
    throw new Error("Order ID not found in payment intent metadata");
  }

  const [updatedOrder] = await db
    .update(orders)
    .set({
      paymentStatus: "FAILED",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.paymentIntent, paymentIntent.id),
        eq(orders.paymentStatus, "UNPAID"),
      ),
    )
    .returning({
      id: orders.id,
    });

  if (!updatedOrder) {
    return;
  }
}

async function markOrderRefunded(charge: Stripe.Charge) {
  const paymentIntentId = charge.payment_intent as string | null;

  if (!paymentIntentId) {
    throw new Error("Payment intent not found for refunded charge");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  const orderId = paymentIntent.metadata?.orderId;

  if (!orderId) {
    throw new Error("Order ID not found in refunded payment intent metadata");
  }

  const [updatedOrder] = await db
    .update(orders)
    .set({
      paymentStatus: "REFUNDED",
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId))
    .returning({
      id: orders.id,
    });

  if (!updatedOrder) {
    throw new Error(`Failed to update refunded order ${orderId}`);
  }
}

// Payment completion and removal of purchased quantities happen once together.
// Refreshing an old receipt must never clear a shopper's new cart.
async function completePaidOrder(
  orderId: string,
  details: {
    paymentIntent: string | null;
    phone?: string;
    shippingAddress?: string;
  },
) {
  await db.transaction(async (tx) => {
    const [paidOrder] = await tx
      .update(orders)
      .set({
        ...details,
        status: sql`case when ${orders.status} = 'PENDING' then 'PROCESSING'::order_status else ${orders.status} end`,
        paymentStatus: "PAID",
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(orders.id, orderId),
          inArray(orders.paymentStatus, ["UNPAID", "FAILED"]),
        ),
      )
      .returning({ userId: orders.userId });
    if (!paidOrder) return;
    const cart = await tx.query.carts.findFirst({
      where: { userId: paidOrder.userId },
    });
    if (!cart) return;
    await tx.execute(
      sql`select id from cart_items where cart_id = ${cart.id} for update`,
    );
    const items = await tx.query.cartItems.findMany({
      where: { cartId: cart.id },
    });
    const purchasedItems = await tx.query.orderItems.findMany({
      where: { orderId },
    });
    for (const item of items) {
      const purchasedQuantity = purchasedItems
        .filter((purchased) => purchased.variantId === item.variantId)
        .reduce((total, purchased) => total + purchased.quantity, 0);
      if (!purchasedQuantity) continue;
      if (item.quantity <= purchasedQuantity)
        await tx.delete(cartItems).where(eq(cartItems.id, item.id));
      else
        await tx
          .update(cartItems)
          .set({ quantity: item.quantity - purchasedQuantity })
          .where(eq(cartItems.id, item.id));
    }
  });
}

function formatStripeAddress(
  address: Stripe.Address | Stripe.AddressParam | null | undefined,
) {
  const parts = [
    address?.line1,
    address?.line2,
    address?.city,
    address?.state,
    address?.postal_code,
    address?.country,
  ].filter((part): part is string => Boolean(part));

  return parts.length > 0 ? parts.join(", ") : null;
}
