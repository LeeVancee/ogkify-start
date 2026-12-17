import { createServerFn } from "@tanstack/solid-start";
import { and, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { fromUsdCents } from "@/lib/commerce";

export interface FilterOptions {
  category?: string;
  featured?: boolean;
  sort?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  colors?: Array<string>;
  editions?: Array<string>;
  page?: number;
  limit?: number;
}

export const getCategories = createServerFn().handler(async () => {
  const categoriesList = await db.query.categories.findMany({
    orderBy: { createdAt: "desc" },
    columns: {
      id: true,
      name: true,
      imageUrl: true,
    },
  });
  return categoriesList;
});

export const getFeaturedProducts = createServerFn()
  .validator((limit?: number) => limit || 4)
  .handler(async ({ data: limit }) => {
    const productsList = await db.query.products.findMany({
      where: {
        isFeatured: true,
        isArchived: false,
      },
      with: {
        category: true,
        images: { orderBy: { position: "asc" } },
      },
      orderBy: { createdAt: "desc" },
      limit,
    });

    return productsList.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: fromUsdCents(product.priceCents),
      images: product.images.map((image) => image.url),
      category: product.category.name || "Uncategorized",
    }));
  });

export const getFilteredProducts = createServerFn()
  .validator((options: FilterOptions = {}) =>
    z
      .object({
        category: z.string().max(200).optional(),
        featured: z.boolean().optional(),
        sort: z
          .enum(["featured", "newest", "price-asc", "price-desc"])
          .optional(),
        search: z.string().max(200).optional(),
        minPrice: z.number().nonnegative().optional(),
        maxPrice: z.number().nonnegative().optional(),
        colors: z.array(z.string()).max(100).optional(),
        editions: z.array(z.string()).max(100).optional(),
        page: z.number().int().min(1).optional(),
        limit: z.number().int().min(1).max(100).optional(),
      })
      .parse(options),
  )
  .handler(async ({ data: options }) => {
    const page = options.page || 1;
    const limit = options.limit || 12;
    const offset = (page - 1) * limit;

    let orderBy: {
      priceCents?: "asc" | "desc";
      createdAt?: "asc" | "desc";
      isFeatured?: "asc" | "desc";
    } = { createdAt: "desc" };

    if (options.sort) {
      switch (options.sort) {
        case "price-asc":
          orderBy = { priceCents: "asc" };
          break;
        case "price-desc":
          orderBy = { priceCents: "desc" };
          break;
        case "newest":
          orderBy = { createdAt: "desc" };
          break;
        case "featured":
        default:
          orderBy = { isFeatured: "desc", createdAt: "desc" };
      }
    }

    let productsList = await db.query.products.findMany({
      where: {
        RAW: (table) =>
          and(
            eq(table.isArchived, false),
            options.featured ? eq(table.isFeatured, true) : undefined,
            options.minPrice !== undefined
              ? sql`${table.priceCents} >= ${options.minPrice}::numeric * 100`
              : undefined,
            options.maxPrice !== undefined
              ? sql`${table.priceCents} <= ${options.maxPrice}::numeric * 100`
              : undefined,
            options.search
              ? or(
                  ilike(table.name, `%${options.search}%`),
                  ilike(table.description, `%${options.search}%`),
                )
              : undefined,
          )!,
      },
      with: {
        category: true,
        images: { orderBy: { position: "asc" } },
        variants: {
          where: { isActive: true },
          with: { color: true, edition: true },
        },
      },
      orderBy,
    });

    if (options.category) {
      productsList = productsList.filter(
        (product) => product.category.name === options.category,
      );
    }

    const colorNames = options.colors ?? [];
    const editionValues = options.editions ?? [];
    if (colorNames.length || editionValues.length) {
      productsList = productsList.filter((product) =>
        product.variants.some(
          ({ color, edition }) =>
            (colorNames.length === 0 ||
              (color && colorNames.includes(color.name))) &&
            (editionValues.length === 0 ||
              (edition && editionValues.includes(edition.value))),
        ),
      );
    }

    const total = productsList.length;
    const paginatedProducts = productsList.slice(offset, offset + limit);

    const formattedProducts = paginatedProducts.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: fromUsdCents(product.priceCents),
      images: product.images.map((image) => image.url),
      category: product.category.name,
    }));

    return {
      products: formattedProducts,
      total,
    };
  });
