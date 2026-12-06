import Loader2 from "@lucide/solid/icons/loader-circle";
import Trash2 from "@lucide/solid/icons/trash";
import { createSignal } from "solid-js";
import { toast } from "solid-sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteUnpaidOrder } from "@/server/shop/orders";

interface DeleteOrderButtonProps {
  orderId: string;
  orderNumber: string;
  onDeleted?: () => void;
}

export function DeleteOrderButton(props: DeleteOrderButtonProps) {
  const [isLoading, setIsLoading] = createSignal(false);
  const [isOpen, setIsOpen] = createSignal(false);

  async function handleDelete() {
    setIsLoading(true);

    const result = await deleteUnpaidOrder({ data: props.orderId }).catch(
      (error: unknown) => ({
        success: false as const,
        error:
          error instanceof Error ? error.message : "Failed to delete order",
      }),
    );

    if (result.success) {
      toast.success("Order deleted successfully");
      setIsOpen(false);
      props.onDeleted?.();
    } else {
      toast.error(result.error || "Failed to delete order");
    }
    setIsLoading(false);
  }

  return (
    <AlertDialog open={isOpen()} onOpenChange={setIsOpen}>
      <AlertDialogTrigger
        render={(triggerProps) => (
          <Button {...triggerProps} variant="destructive" size="sm">
            <Trash2 class="mr-2 h-4 w-4" />
            Cancel Order
          </Button>
        )}
      />

      <AlertDialogContent class="shop-theme">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure you want to cancel this order?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete order #{props.orderNumber}. This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleDelete();
            }}
            disabled={isLoading()}
            class="bg-destructive "
          >
            {isLoading() ? (
              <>
                <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Order"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
