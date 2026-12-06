import CircleCheckIcon from "@lucide/solid/icons/circle-check";
import InfoIcon from "@lucide/solid/icons/info";
import Loader2Icon from "@lucide/solid/icons/loader-circle";
import OctagonXIcon from "@lucide/solid/icons/octagon-x";
import TriangleAlertIcon from "@lucide/solid/icons/triangle-exclamation-point";
import { Toaster as SolidToaster } from "solid-sonner";

export function Toaster() {
  return (
    <SolidToaster
      theme="system"
      position="top-center"
      class="toaster group"
      icons={{
        success: <CircleCheckIcon class="size-4" />,
        info: <InfoIcon class="size-4" />,
        warning: <TriangleAlertIcon class="size-4" />,
        error: <OctagonXIcon class="size-4" />,
        loading: <Loader2Icon class="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:border-border group-[.toaster]:bg-popover group-[.toaster]:text-popover-foreground group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius)",
      }}
    />
  );
}
