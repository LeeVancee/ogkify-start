import { createServerFn } from "@tanstack/solid-start";
import { and, count, eq, sum } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orders } from "@/db/schema";
import type { AdminOrderListItem } from "@/lib/admin/types";
import { fromUsdCents } from "@/lib/commerce";

import { requireAdminSession } from "../require-admin";

const updateSchema = z.object({
  orderId: z.uuid(),
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"]),
});

export const listAdminOrders = createServerFn().handler(
  async (): Promise<AdminOrderListItem[]> => {
    const list = await db.query.orders.findMany({
      with: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return list.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
      totalAmount: fromUsdCents(order.totalCents),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        imageUrl: item.imageUrl,
        quantity: item.quantity,
        price: fromUsdCents(item.unitPriceCents),
        color: item.color?.name ?? null,
        edition: item.edition?.value ?? null,
      })),
    }));
  },
);

export const updateAdminOrderStatus = createServerFn({ method: "POST" })
  .validator((input: { orderId: string; status: string }) =>
    updateSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const adminSession = await requireAdminSession();
    if (!adminSession.ok) {
      return { success: false, error: adminSession.error };
    }

    const needsPayment =
      data.status === "PROCESSING" || data.status === "COMPLETED";
    const [updatedOrder] = await db
      .update(orders)
      .set({
        status: data.status,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(orders.id, data.orderId),
          needsPayment ? eq(orders.paymentStatus, "PAID") : undefined,
        ),
      )
      .returning({ id: orders.id });
    if (!updatedOrder) {
      return {
        success: false,
        error: "Order not found or payment is required for this status",
      };
    }

    return { success: true };
  });

export const getAdminOrderStats = createServerFn().handler(async () => {
  const [pending, completed, paidRevenue] = await Promise.all([
    db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "PENDING")),
    db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, "COMPLETED")),
    db
      .select({ total: sum(orders.totalCents) })
      .from(orders)
      .where(eq(orders.paymentStatus, "PAID")),
  ]);

  return {
    pendingOrders: pending[0]?.count ?? 0,
    completedOrders: completed[0]?.count ?? 0,
    totalRevenue: fromUsdCents(Number(paidRevenue[0]?.total ?? 0)),
  };
});
