import Loader2 from "@lucide/solid/icons/loader-circle";
import { useNavigate } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { toast } from "solid-sonner";

import { Button } from "@/components/ui/button";
import { createOrderPaymentIntent } from "@/server/shop/orders";

interface PayOrderButtonProps {
  orderId: string;
}

export function PayOrderButton(props: PayOrderButtonProps) {
  const [isLoading, setIsLoading] = createSignal(false);
  const navigate = useNavigate();

  async function handlePayment() {
    setIsLoading(true);

    const result = await createOrderPaymentIntent({
      data: props.orderId,
    }).catch((error: unknown) => ({
      success: false as const,
      error: error instanceof Error ? error.message : "Payment process failed",
    }));

    if (result.success) {
      navigate({
        to: "/checkout",
        search: {
          order_id: result.orderId,
        },
      });
    } else {
      toast.error(result.error || "Failed to initialize payment");
    }
    setIsLoading(false);
  }

  return (
    <Button onClick={handlePayment} disabled={isLoading()}>
      {isLoading() ? (
        <>
          <Loader2 class="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        "Pay Now"
      )}
    </Button>
  );
}
