import ArrowUpRight from "@lucide/solid/icons/arrow-up-right";
import ImageOff from "@lucide/solid/icons/image-off";
import { Link } from "@tanstack/solid-router";

import { formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string | null;
  category?: string;
}
export default function ProductCard(props: { product: Product }) {
  return (
    <Link
      to="/product/$id"
      params={{ id: props.product.id }}
      class="group block min-w-0"
    >
      <div class="product-photo relative mb-4 flex aspect-[4/5] items-center justify-center overflow-hidden">
        {props.product.image ? (
          <img
            src={props.product.image}
            alt={props.product.name}
            loading="lazy"
            class="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ImageOff class="size-8 text-muted-foreground" />
        )}
        <span
          aria-hidden="true"
          class="absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-lg bg-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <ArrowUpRight class="size-4" />
        </span>
      </div>
      <p class="mb-2 text-[10px] tracking-[0.08em] text-muted-foreground">
        {props.product.category || "OGKIFY COLLECTION"}
      </p>
      <h3 class="line-clamp-2 min-h-10 text-[13px] font-medium leading-5 group-hover:text-muted-foreground">
        {props.product.name}
      </h3>
      <p class="mt-2 text-[13px] tabular-nums">
        {formatPrice(props.product.price)}
      </p>
    </Link>
  );
}
