import type { Category } from "@/lib/types";

export interface SearchParams {
  category?: string;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  color?: string | Array<string>;
  edition?: string | Array<string>;
  [key: string]: string | number | Array<string> | boolean | undefined;
}

export interface FilterProps {
  categories: Array<Category>;
  colors?: Array<{ id: string; name: string; value: string }>;
  editions?: Array<{ id: string; name: string; value: string }>;
  maxPrice?: number;
}

export function createQueryParams(
  search: SearchParams,
  params: Record<
    string,
    string | number | Array<string> | boolean | null | undefined
  >,
): SearchParams {
  const newParams = { ...search } as SearchParams;

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) {
      delete newParams[key];
    } else {
      newParams[key] = value;
    }
  }

  return newParams;
}
