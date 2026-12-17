import { notFound } from "@tanstack/solid-router";
import { createServerFn } from "@tanstack/solid-start";
import { z } from "zod";

import { db } from "@/db";
import { fromUsdCents } from "@/lib/commerce";

export const getProduct = createServerFn()
  .validator((id: string) => z.uuid().parse(id))
  .handler(async ({ data: id }) => {
    const product = await db.query.products.findFirst({
      where: { id, isArchived: false },
      with: {
        category: true,
        variants: {
          where: { isActive: true },
          with: { color: true, edition: true },
          orderBy: { id: "asc" },
        },
        images: { orderBy: { position: "asc" } },
      },
    });

    if (!product) {
      throw notFound();
    }

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: fromUsdCents(product.priceCents),
      category: product.category.name,
      categoryId: product.categoryId,
      variants: product.variants.map(({ id, color, edition }) => ({
        id,
        color: color?.name ?? null,
        edition: edition?.name ?? null,
      })),
      images: product.images.length
        ? product.images.map((image) => image.url)
        : ["/product-placeholder.svg"],
      inStock: product.variants.length > 0,
      freeShipping: true,
    };
  });

export const getRelatedProducts = createServerFn()
  .validator((params: { productId: string; category: string }) => params)
  .handler(async ({ data: { productId, category } }) => {
    const productsList = await db.query.products.findMany({
      where: {
        categoryId: category,
        id: { ne: productId },
        isArchived: false,
      },
      with: {
        images: { orderBy: { position: "asc" } },
      },
      limit: 4,
    });

    return productsList.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: fromUsdCents(product.priceCents),
      images: product.images.length
        ? product.images.map((image) => image.url)
        : ["/product-placeholder.svg"],
    }));
  });
