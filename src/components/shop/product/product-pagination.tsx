import ChevronLeft from "@lucide/solid/icons/chevron-left";
import ChevronRight from "@lucide/solid/icons/chevron-right";
import { useNavigate } from "@tanstack/solid-router";
import { createMemo, Loading, Show } from "solid-js";

interface ProductPaginationProps {
  currentPage: number;
  totalPages: number;
}

function ProductPaginationContent(props: ProductPaginationProps) {
  const navigate = useNavigate();

  const handlePageChange = (page: number) => {
    if (page < 1 || page > props.totalPages) return;
    navigate({
      to: "/products",
      search: (prev) => ({ ...prev, page }),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Show when={props.totalPages > 1}>
      <div class="mt-12 flex items-center justify-center gap-3">
        {/* Previous Button */}
        <button
          type="button"
          disabled={props.currentPage === 1}
          onClick={() => handlePageChange(props.currentPage - 1)}
          class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft class="h-5 w-5" />
        </button>

        {/* Page Numbers */}
        <div class="flex items-center gap-2">
          {Array.from({ length: props.totalPages }, (_, index) => {
            const page = index + 1;
            const isCurrent = createMemo(() => page === props.currentPage);

            return (
              <button
                type="button"
                onClick={() => handlePageChange(page)}
                class={
                  isCurrent()
                    ? "h-10 w-10 rounded-full bg-slate-900 text-sm font-medium text-white shadow-lg shadow-slate-200 transition-all"
                    : "h-10 w-10 rounded-full text-sm text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                }
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          type="button"
          disabled={props.currentPage === props.totalPages}
          onClick={() => handlePageChange(props.currentPage + 1)}
          class="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight class="h-5 w-5" />
        </button>
      </div>
    </Show>
  );
}

export function ProductPagination(props: ProductPaginationProps) {
  return (
    <Loading fallback={<></>}>
      <ProductPaginationContent {...props} />
    </Loading>
  );
}
