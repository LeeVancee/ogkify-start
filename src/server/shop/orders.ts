import { createServerFn } from "@tanstack/solid-start";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orders, type orderItems } from "@/db/schema";
import { fromUsdCents } from "@/lib/commerce";

import { getSession } from "../getSession";
import {
  getCheckoutOrderPayment,
  prepareExistingOrderPayment,
  synchronizePaidOrder,
} from "../order-payment";

const orderIdSchema = z.uuid();
const checkoutOrderDetailsSchema = z.object({
  orderId: z.uuid(),
  shippingAddress: z.string().trim().min(1).max(1000),
  phone: z.string().trim().max(50).optional(),
});

function presentOrderItem(item: typeof orderItems.$inferSelect) {
  return {
    id: item.id,
    productName: item.productName,
    quantity: item.quantity,
    price: fromUsdCents(item.unitPriceCents),
    imageUrl: item.imageUrl ?? "/product-placeholder.svg",
    color: item.color,
    edition: item.edition,
  };
}

async function listCustomerOrders(userId: string, payableOnly = false) {
  const ordersList = await db.query.orders.findMany({
    where: payableOnly
      ? {
          userId,
          status: "PENDING",
          paymentStatus: { in: ["UNPAID", "FAILED"] },
        }
      : { userId },
    with: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return ordersList.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customer: order.customerName,
    email: order.customerEmail,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalAmount: fromUsdCents(order.totalCents),
    totalItems: order.items.reduce((sum, item) => sum + item.quantity, 0),
    firstItemImage: order.items[0]?.imageUrl ?? "/product-placeholder.svg",
    items: order.items.map(presentOrderItem),
  }));
}

export const getUserOrders = createServerFn().handler(async () => {
  const session = await getSession();
  if (!session?.user.id) return { success: false, orders: [] };
  return { success: true, orders: await listCustomerOrders(session.user.id) };
});

export const getUnpaidOrders = createServerFn().handler(async () => {
  const session = await getSession();
  if (!session?.user.id) return { success: false, orders: [] };
  return {
    success: true,
    orders: await listCustomerOrders(session.user.id, true),
  };
});

export const createOrderPaymentIntent = createServerFn({ method: "POST" })
  .validator((orderId: string) => orderIdSchema.parse(orderId))
  .handler(async ({ data: orderId }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { error: "Unauthorized", success: false };
    }

    try {
      const payment = await prepareExistingOrderPayment(
        orderId,
        session.user.id,
      );

      return {
        success: true,
        orderId: payment.orderId,
        clientSecret: payment.clientSecret,
      };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Payment client secret is unavailable",
        success: false,
      };
    }
  });

export const getCheckoutOrder = createServerFn()
  .validator((orderId: string) => orderIdSchema.parse(orderId))
  .handler(async ({ data: orderId }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { error: "Unauthorized", success: false };
    }

    try {
      const payment = await getCheckoutOrderPayment(orderId, session.user.id);
      const { order } = payment;

      return {
        success: true,
        clientSecret: payment.clientSecret,
        customerEmail: order.customerEmail,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: fromUsdCents(order.totalCents),
          items: order.items.map(presentOrderItem),
        },
      };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Payment client secret is unavailable",
        success: false,
      };
    }
  });

export const updateCheckoutOrderDetails = createServerFn({ method: "POST" })
  .validator((input: z.infer<typeof checkoutOrderDetailsSchema>) =>
    checkoutOrderDetailsSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { error: "Unauthorized", success: false };
    }

    const [updatedOrder] = await db
      .update(orders)
      .set({
        shippingAddress: data.shippingAddress,
        phone: data.phone,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(orders.id, data.orderId),
          eq(orders.userId, session.user.id),
          eq(orders.status, "PENDING"),
          inArray(orders.paymentStatus, ["UNPAID", "FAILED"]),
        ),
      )
      .returning({
        id: orders.id,
      });

    if (!updatedOrder) {
      return { error: "Order not found or already paid", success: false };
    }

    return { success: true };
  });

export const getOrderById = createServerFn()
  .validator((orderId: string) => orderId)
  .handler(async ({ data: orderId }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { success: false, error: "Unauthorized" };
    }

    const order = await db.query.orders.findFirst({
      where: { id: orderId, userId: session.user.id },
      columns: { id: true },
    });

    if (!order) {
      return { success: false, error: "Order not found" };
    }

    const synchronizedOrder = await synchronizePaidOrder(
      order.id,
      session.user.id,
    );

    return { success: true, order: synchronizedOrder };
  });

export const deleteUnpaidOrder = createServerFn({ method: "POST" })
  .validator((orderId: string) => orderId)
  .handler(async ({ data: orderId }) => {
    const session = await getSession();

    if (!session?.user.id) {
      return { success: false, error: "Unauthorized" };
    }

    const [deleted] = await db
      .delete(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.userId, session.user.id),
          eq(orders.status, "PENDING"),
          inArray(orders.paymentStatus, ["UNPAID", "FAILED"]),
        ),
      )
      .returning({ id: orders.id });

    if (!deleted) {
      return {
        success: false,
        error: "Order not found or not eligible for deletion",
      };
    }
    return { success: true, message: "Order deleted successfully" };
  });
