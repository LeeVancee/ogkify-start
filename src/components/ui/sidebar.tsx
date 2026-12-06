import PanelLeft from "@lucide/solid/icons/panel-left";
import type { JSX } from "@solidjs/web";
import {
  createContext,
  createSignal,
  omit,
  onSettled,
  useContext,
} from "solid-js";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import { Button } from "./button";
import { Sheet, SheetContent, SheetTitle } from "./sheet";

interface SidebarState {
  open: () => boolean;
  mobileOpen: () => boolean;
  setMobileOpen: (open: boolean) => void;
  toggle: () => void;
}

const SidebarContext = createContext<SidebarState>();

function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("SidebarProvider is required");
  return context;
}

export function SidebarProvider(props: JSX.IntrinsicElements["div"]) {
  const isMobile = useIsMobile();
  const [open, setOpen] = createSignal(true);
  const [mobileOpen, setMobileOpen] = createSignal(false);

  function toggle() {
    if (isMobile()) {
      setMobileOpen((current) => !current);
    } else {
      const next = !open();
      setOpen(next);
      document.cookie = `sidebar_state=${next}; path=/; max-age=604800`;
    }
  }

  onSettled(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "b" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <SidebarContext value={{ open, mobileOpen, setMobileOpen, toggle }}>
      <div
        {...omit(props, "class")}
        data-slot="sidebar-wrapper"
        class={cn("flex min-h-svh w-full", props.class)}
      />
    </SidebarContext>
  );
}

export function Sidebar(props: JSX.IntrinsicElements["div"]) {
  const sidebar = useSidebar();
  return (
    <>
      <div
        class={cn(
          "group relative hidden shrink-0 overflow-hidden transition-[width] duration-200 md:block",
          sidebar.open() ? "w-64" : "w-0",
        )}
      >
        <aside
          class={cn(
            "absolute inset-y-0 left-0 flex h-svh w-64 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform duration-200 group-[.w-0]:-translate-x-full",
            props.class,
          )}
          inert={!sidebar.open()}
        >
          {props.children}
        </aside>
      </div>
      <Sheet open={sidebar.mobileOpen()} onOpenChange={sidebar.setMobileOpen}>
        <SheetContent
          side="left"
          class="dashboard-theme w-72 bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetTitle class="sr-only">Sidebar</SheetTitle>
          {props.children}
        </SheetContent>
      </Sheet>
    </>
  );
}

export function SidebarTrigger(props: { class?: string }) {
  const sidebar = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      class={props.class}
      onClick={sidebar.toggle}
    >
      <PanelLeft />
      <span class="sr-only">Toggle Sidebar</span>
    </Button>
  );
}
