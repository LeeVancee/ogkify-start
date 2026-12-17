import { createServerFn } from "@tanstack/solid-start";
import { count, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { categories, colors, editions } from "@/db/schema";
import type { AdminResourceFormValues } from "@/lib/admin/types";

import { requireAdminSession } from "../require-admin";

const idSchema = z.uuid();

const categorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  imageUrl: z.string().trim().url().or(z.literal("")).optional(),
});

const colorSchema = z.object({
  name: z.string().trim().min(1).max(50),
  value: z
    .string()
    .trim()
    .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/),
});

const editionSchema = z.object({
  name: z.string().trim().min(1).max(50),
  value: z.string().trim().min(1).max(50),
});

async function requireWritableAdmin() {
  const adminSession = await requireAdminSession();
  if (!adminSession.ok) {
    return { ok: false as const, error: adminSession.error };
  }
  return { ok: true as const };
}

export const listAdminCategories = createServerFn().handler(async () => {
  return db.query.categories.findMany({
    orderBy: { createdAt: "desc" },
  });
});

export const getAdminCategoryDetail = createServerFn()
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const category = await db.query.categories.findFirst({
      where: { id },
    });

    if (!category) {
      throw new Error("Category not found");
    }

    return category;
  });

export const saveAdminCategory = createServerFn({ method: "POST" })
  .validator((input: { id?: string; values: AdminResourceFormValues }) => ({
    id: input.id,
    values: categorySchema.parse(input.values),
  }))
  .handler(async ({ data: input }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    const values = {
      name: input.values.name,
      imageUrl: input.values.imageUrl || null,
      updatedAt: new Date(),
    };

    if (input.id) {
      const [category] = await db
        .update(categories)
        .set(values)
        .where(eq(categories.id, input.id))
        .returning();
      return { success: true, data: category };
    }

    const [category] = await db
      .insert(categories)
      .values({
        name: values.name,
        imageUrl: values.imageUrl,
      })
      .returning();
    return { success: true, data: category };
  });

export const deleteAdminCategory = createServerFn({ method: "POST" })
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    await db.delete(categories).where(eq(categories.id, id));
    return { success: true };
  });

export const listAdminColors = createServerFn().handler(async () => {
  return db.query.colors.findMany({
    orderBy: { name: "asc" },
  });
});

export const getAdminColorDetail = createServerFn()
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const color = await db.query.colors.findFirst({
      where: { id },
    });

    if (!color) {
      throw new Error("Color not found");
    }

    return color;
  });

export const saveAdminColor = createServerFn({ method: "POST" })
  .validator((input: { id?: string; values: AdminResourceFormValues }) => ({
    id: input.id,
    values: colorSchema.parse(input.values),
  }))
  .handler(async ({ data: input }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    if (input.id) {
      const [color] = await db
        .update(colors)
        .set({
          name: input.values.name,
          value: input.values.value,
          updatedAt: new Date(),
        })
        .where(eq(colors.id, input.id))
        .returning();
      return { success: true, data: color };
    }

    const [color] = await db
      .insert(colors)
      .values({
        name: input.values.name,
        value: input.values.value,
      })
      .returning();
    return { success: true, data: color };
  });

export const deleteAdminColor = createServerFn({ method: "POST" })
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    await db.delete(colors).where(eq(colors.id, id));
    return { success: true };
  });

export const listAdminEditions = createServerFn().handler(async () => {
  return db.query.editions.findMany({
    orderBy: { name: "asc" },
  });
});

export const getAdminEditionDetail = createServerFn()
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const edition = await db.query.editions.findFirst({
      where: { id },
    });

    if (!edition) {
      throw new Error("Edition not found");
    }

    return edition;
  });

export const saveAdminEdition = createServerFn({ method: "POST" })
  .validator((input: { id?: string; values: AdminResourceFormValues }) => ({
    id: input.id,
    values: editionSchema.parse(input.values),
  }))
  .handler(async ({ data: input }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    if (input.id) {
      const [edition] = await db
        .update(editions)
        .set({
          name: input.values.name,
          value: input.values.value,
          updatedAt: new Date(),
        })
        .where(eq(editions.id, input.id))
        .returning();
      return { success: true, data: edition };
    }

    const [edition] = await db
      .insert(editions)
      .values({
        name: input.values.name,
        value: input.values.value,
      })
      .returning();
    return { success: true, data: edition };
  });

export const deleteAdminEdition = createServerFn({ method: "POST" })
  .validator((id: string) => idSchema.parse(id))
  .handler(async ({ data: id }) => {
    const admin = await requireWritableAdmin();
    if (!admin.ok) return { success: false, error: admin.error };

    await db.delete(editions).where(eq(editions.id, id));
    return { success: true };
  });

export const getAdminResourceCounts = createServerFn().handler(async () => {
  const [categoryCount, colorCount, editionCount] = await Promise.all([
    db.select({ count: count() }).from(categories),
    db.select({ count: count() }).from(colors),
    db.select({ count: count() }).from(editions),
  ]);

  return {
    categoriesCount: categoryCount[0]?.count ?? 0,
    colorsCount: colorCount[0]?.count ?? 0,
    editionsCount: editionCount[0]?.count ?? 0,
  };
});
