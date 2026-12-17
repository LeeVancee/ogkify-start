import type { AdminProductDetail, AdminProductFormValues } from "./types";

export function emptyProductFormValues(): AdminProductFormValues {
  return {
    name: "",
    description: "",
    price: "",
    categoryId: "",
    variants: [{ colorId: null, editionId: null }],
    images: [""],
    isFeatured: false,
    isArchived: false,
  };
}

export function productToFormValues(
  product: AdminProductDetail,
): AdminProductFormValues {
  return {
    name: product.name,
    description: product.description,
    price: product.price,
    categoryId: product.categoryId,
    variants: product.variants,
    images: product.images.length > 0 ? product.images : [""],
    isFeatured: product.isFeatured,
    isArchived: product.isArchived,
  };
}
