import { useNavigate, useSearch } from "@tanstack/solid-router";
import { createMemo } from "solid-js";

import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";

import { createQueryParams } from "./filter-types";

interface PriceFilterProps {
  maxPrice?: number;
}

export function PriceFilter(props: PriceFilterProps) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const search = useSearch({ strict: false });

  const currentMinPrice = createMemo(() => search().minPrice ?? 0);
  const currentMaxPrice = createMemo(
    () => search().maxPrice ?? props.maxPrice ?? 5000,
  );

  const handleChange = (value: number | readonly number[]) => {
    const values = Array.isArray(value) ? [...value] : [value];
    if (values.length === 2) {
      const [min, max] = values;
      void navigate({
        to: "/products",
        search: createQueryParams(search(), {
          minPrice: min > 0 ? min : undefined,
          maxPrice: max < (props.maxPrice ?? 5000) ? max : undefined,
          page: 1,
        }),
        replace: true,
      });
    }
  };

  return (
    <section class="space-y-4">
      <h3 class="text-xs font-medium text-muted-foreground">
        {t("shop.productFilters.priceRange")}
      </h3>
      <div class="space-y-6 pt-2">
        <Slider
          aria-label={t("shop.productFilters.priceRange")}
          value={[currentMinPrice(), currentMaxPrice()]}
          min={0}
          max={props.maxPrice ?? 5000}
          step={50}
          onValueChange={handleChange}
        />
        <div class="flex items-center justify-between gap-2 text-xs tabular-nums text-foreground">
          <span class="border border-border px-3 py-2.5">
            {formatPrice(currentMinPrice())}
          </span>
          <span aria-hidden="true" class="text-muted-foreground">
            —
          </span>
          <span class="border border-border px-3 py-2.5">
            {formatPrice(currentMaxPrice())}
          </span>
        </div>
      </div>
    </section>
  );
}
