import { createServerFn } from "@tanstack/solid-start";
import { count, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { images, products, productVariants } from "@/db/schema";
import type {
  AdminProductDetail,
  AdminProductFormValues,
  AdminProductListItem,
} from "@/lib/admin/types";
import { fromUsdCents, parseUsdCents } from "@/lib/commerce";

import { requireAdminSession } from "../require-admin";

const idSchema = z.uuid();
const productSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1),
  price: z.string().transform((value, ctx) => {
    const cents = parseUsdCents(value);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Enter a valid USD price" });
      return z.NEVER;
    }
    return cents;
  }),
  categoryId: z.uuid(),
  variants: z
    .array(
      z.object({
        colorId: z.uuid().nullable(),
        editionId: z.uuid().nullable(),
      }),
    )
    .min(1)
    .refine(
      (variants) =>
        new Set(
          variants.map(({ colorId, editionId }) => `${colorId}/${editionId}`),
        ).size === variants.length,
      { message: "Each variant must have a distinct color and edition" },
    ),
  images: z.array(z.string().trim().url()).min(1),
  isFeatured: z.boolean().default(false),
  isArchived: z.boolean().default(false),
});

async function requireWritableAdmin() {
  const adminSession = await requireAdminSession();
  if (!adminSession.ok) {
    return { ok: false as const, error: adminSession.error };
  }
  return { ok: true as const };
}

export const listAdminProducts = createServerFn().handler(
  async (): Promise<AdminProductListItem[]> => {
    const list = await db.query.products.findMany({
      with: {
        category: true,
        images: { orderBy: { position: "asc" } },
        variants: {
          where: { isActive: true },
          with: { color: true, edition: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return list.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: fromUsdCents(product.priceCents),
      categoryName: product.category.name,
      colors: [
        ...new Map(
          product.variants.flatMap(({ color }) =>
            color ? [[color.id, color]] : [],
          ),
        ).values(),
      ],
      editions: [
        ...new Map(
          product.variants.flatMap(({ edition }) =>
            edition ? [[edition.id, edition]] : [],
          ),
        ).values(),
      ],
      imageUrl: product.images[0]?.url ?? null,
      imageCount: product.images.length,
      isFeatured: product.isFeatured,
      isArchived: product.isArchived,
      createdAt: product.createdAt.toISOString(),
    }));
  },
);

export const getAdminProductDetail = createServerFn()
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }): Promise<AdminProductDetail> => {
    const product = await db.query.products.findFirst({
      where: { id },
      with: {
        images: { orderBy: { position: "asc" } },
        variants: { where: { isActive: true }, orderBy: { id: "asc" } },
      },
    });

    if (!product) {
      throw new Error("Product not found");
    }

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: String(fromUsdCents(product.priceCents)),
      categoryId: product.categoryId,
      variants: product.variants.map(({ colorId, editionId }) => ({
        colorId,
        editionId,
      })),
      images: product.images.map((item) => item.url),
      isFeatured: product.isFeatured,
      isArchived: product.isArchived,
    };
  });

export const getAdminProductFormData = createServerFn().handler(async () => {
  const [categoryList, colorList, editionList] = await Promise.all([
    db.query.categories.findMany({
      orderBy: { createdAt: "desc" },
    }),
    db.query.colors.findMany({
      orderBy: { name: "asc" },
    }),
    db.query.editions.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    categories: categoryList,
    colors: colorList,
    editions: editionList,
  };
});

export const saveAdminProduct = createServerFn({ method: "POST" })
  .validator((input: { id?: string; values: AdminProductFormValues }) => ({
    id: idSchema.optional().parse(input.id),
    values: productSchema.parse(input.values),
  }))
  .handler(async ({ data: input }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    const values = {
      name: input.values.name,
      description: input.values.description,
      priceCents: input.values.price,
      categoryId: input.values.categoryId,
      isFeatured: input.values.isFeatured,
      isArchived: input.values.isArchived,
    };

    return db.transaction(async (tx) => {
      const [product] = input.id
        ? await tx
            .update(products)
            .set({ ...values, updatedAt: new Date() })
            .where(eq(products.id, input.id))
            .returning({ id: products.id })
        : await tx
            .insert(products)
            .values(values)
            .returning({ id: products.id });
      if (!product) return { success: false, error: "Product not found" };

      if (input.id) {
        await tx
          .update(productVariants)
          .set({ isActive: false })
          .where(eq(productVariants.productId, product.id));
        await tx.delete(images).where(eq(images.productId, product.id));
      }

      await tx
        .insert(productVariants)
        .values(
          input.values.variants.map((variant) => ({
            ...variant,
            productId: product.id,
          })),
        )
        .onConflictDoUpdate({
          target: [
            productVariants.productId,
            productVariants.colorId,
            productVariants.editionId,
          ],
          set: { isActive: true },
        });
      await tx.insert(images).values(
        input.values.images.map((url, position) => ({
          productId: product.id,
          url,
          position,
        })),
      );
      return { success: true };
    });
  });

export const deleteAdminProduct = createServerFn({ method: "POST" })
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    await db.delete(products).where(eq(products.id, id));
    return { success: true };
  });

export const getAdminProductStats = createServerFn().handler(async () => {
  const [productCount, productList] = await Promise.all([
    db.select({ count: count() }).from(products),
    db.query.products.findMany({
      columns: {
        id: true,
        isFeatured: true,
      },
    }),
  ]);

  return {
    productsCount: productCount[0]?.count ?? 0,
    featuredProducts: productList.filter((product) => product.isFeatured)
      .length,
  };
});
