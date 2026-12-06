import { useQuery } from "@tanstack/solid-query";

import { sessionQueryOptions } from "@/lib/auth-query";

export function useSessionQuery() {
  const query = useQuery(() => sessionQueryOptions());

  return {
    get session() {
      return query.isPending || query.isError ? null : query.data;
    },
    refetch: query.refetch,
  };
}
