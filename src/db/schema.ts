import { defineRelations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  jsonb,
  unique,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { account, session, user, verification } from "./auth-schema";

export { account, session, user, verification };
export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "CANCELLED",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "UNPAID",
  "PAID",
  "REFUNDED",
  "FAILED",
]);

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const colors = pgTable("colors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name").notNull(),
  value: varchar("value").notNull(), // Hex code
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const editions = pgTable("editions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name").notNull(),
  value: varchar("value").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name").notNull(),
    description: text("description").notNull(),
    priceCents: integer("price_cents").notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    isArchived: boolean("is_archived").default(false).notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    check("product_price_nonnegative", sql`${t.priceCents} >= 0`),
    index().on(t.categoryId),
  ],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    colorId: uuid("color_id").references(() => colors.id),
    editionId: uuid("edition_id").references(() => editions.id),
    isActive: boolean("is_active").default(true).notNull(),
  },
  (t) => [unique().on(t.productId, t.colorId, t.editionId).nullsNotDistinct()],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderNumber: varchar("order_number").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    status: orderStatusEnum("status").default("PENDING").notNull(),
    totalCents: integer("total_cents").notNull(),
    currency: varchar("currency", { length: 3 }).default("usd").notNull(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    phone: varchar("phone"),
    shippingAddress: text("shipping_address"),
    paymentMethod: varchar("payment_method"),
    paymentIntent: varchar("payment_intent").unique(),
    paymentStatus: paymentStatusEnum("payment_status")
      .default("UNPAID")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    check("order_total_nonnegative", sql`${t.totalCents} >= 0`),
    check("order_usd_currency", sql`${t.currency} = 'usd'`),
    index().on(t.userId, t.createdAt),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id").references(() => productVariants.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    imageUrl: text("image_url"),
    color: jsonb("color").$type<{ name: string; value: string }>(),
    edition: jsonb("edition").$type<{ name: string; value: string }>(),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    check("order_item_quantity_positive", sql`${t.quantity} > 0`),
    check("order_item_price_nonnegative", sql`${t.unitPriceCents} >= 0`),
    index().on(t.orderId),
    index().on(t.variantId),
  ],
);

export const images = pgTable(
  "images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    url: text("url").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    unique().on(t.productId, t.position),
    check("image_position_nonnegative", sql`${t.position} >= 0`),
  ],
);

export const carts = pgTable("carts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cartId: uuid("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id")
      .notNull()
      .references(() => productVariants.id, { onDelete: "cascade" }),
    quantity: integer("quantity").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    unique().on(t.cartId, t.variantId),
    check("cart_item_quantity_range", sql`${t.quantity} between 1 and 99`),
    index().on(t.variantId),
  ],
);

export const relations = defineRelations(
  {
    account,
    cartItems,
    carts,
    categories,
    colors,
    editions,
    images,
    orderItems,
    orders,
    productVariants,
    products,
    session,
    user,
    verification,
  },
  (r) => ({
    products: {
      category: r.one.categories({
        from: r.products.categoryId,
        to: r.categories.id,
        optional: false,
      }),
      variants: r.many.productVariants(),
      images: r.many.images(),
    },
    productVariants: {
      product: r.one.products({
        from: r.productVariants.productId,
        to: r.products.id,
        optional: false,
      }),
      color: r.one.colors({ from: r.productVariants.colorId, to: r.colors.id }),
      edition: r.one.editions({
        from: r.productVariants.editionId,
        to: r.editions.id,
      }),
    },
    images: {
      product: r.one.products({
        from: r.images.productId,
        to: r.products.id,
        optional: false,
      }),
    },
    orders: {
      items: r.many.orderItems(),
    },
    orderItems: {
      order: r.one.orders({
        from: r.orderItems.orderId,
        to: r.orders.id,
        optional: false,
      }),
    },
    carts: {
      items: r.many.cartItems(),
    },
    cartItems: {
      cart: r.one.carts({
        from: r.cartItems.cartId,
        to: r.carts.id,
        optional: false,
      }),
      variant: r.one.productVariants({
        from: r.cartItems.variantId,
        to: r.productVariants.id,
        optional: false,
      }),
    },
  }),
);
