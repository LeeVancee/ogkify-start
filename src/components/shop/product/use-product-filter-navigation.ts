import { useNavigate, useSearch } from "@tanstack/solid-router";

import { createQueryParams } from "./filter-types";

export function useProductFilterNavigation() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false });

  const updateSearch = (
    params: Record<
      string,
      string | number | Array<string> | boolean | null | undefined
    >,
  ) => {
    void navigate({
      to: "/products",
      search: createQueryParams(search(), params),
      replace: true,
    });
  };

  const resetSearch = () => {
    void navigate({
      to: "/products",
      search: {},
      replace: true,
    });
  };

  return {
    search,
    updateSearch,
    resetSearch,
  };
}
