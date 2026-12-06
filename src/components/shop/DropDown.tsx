import LayoutDashboard from "@lucide/solid/icons/layout-dashboard";
import LogOut from "@lucide/solid/icons/log-out";
import ShoppingBag from "@lucide/solid/icons/shopping-bag";
import User from "@lucide/solid/icons/user";
import { useQueryClient } from "@tanstack/solid-query";
import { useNavigate } from "@tanstack/solid-router";
import { createSignal, onSettled, Show } from "solid-js";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { useSessionQuery } from "@/lib/auth-hooks";
import { authQueryKeys } from "@/lib/auth-query";
import { useI18n } from "@/lib/i18n";
import { shopQueryKeys } from "@/lib/shop/query-options";
import { cn } from "@/lib/utils";

import { Button } from "../ui/button";

export function DropDown() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const sessionState = useSessionQuery();

  const handleLogout = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: async () => {
          await queryClient.cancelQueries();
          queryClient.clear();
          queryClient.setQueryData(shopQueryKeys.cart(), {
            items: [],
            totalItems: 0,
          });
          queryClient.setQueryData(authQueryKeys.session(), null);
          await queryClient.invalidateQueries({
            queryKey: authQueryKeys.session(),
          });
          navigate({ to: "/" });
        },
      },
    });
  };

  return (
    <Show
      when={sessionState.session}
      keyed
      fallback={
        <Button variant="ghost" onClick={() => navigate({ to: "/login" })}>
          {t("shop.userMenu.login")}
        </Button>
      }
    >
      {(session) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={(triggerProps) => (
              <Button
                {...triggerProps}
                variant="ghost"
                class="relative h-9 w-9 rounded-lg p-0"
                aria-label={session.user.name}
              >
                <AccountAvatar
                  image={session.user.image}
                  name={session.user.name}
                />
              </Button>
            )}
          />
          <DropdownMenuContent class="shop-theme w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel class="font-normal text-black">
                <div class="flex flex-col space-y-1">
                  <p class="text-sm font-medium leading-none">
                    {session.user.name}
                  </p>
                  <p class="text-xs leading-none text-muted-foreground">
                    {session.user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            {session.user.role === "admin" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => navigate({ to: "/dashboard" })}
                >
                  <LayoutDashboard class="mr-2 h-4 w-4" />
                  {t("shop.userMenu.dashboard")}
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuItem onSelect={() => navigate({ to: "/myorders" })}>
              <ShoppingBag class="mr-2 h-4 w-4" />
              {t("shop.userMenu.myOrders")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate({ to: "/profile" })}>
              <User class="mr-2 h-4 w-4" />
              {t("shop.userMenu.profile")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout}>
              <LogOut class="mr-2 h-4 w-4" />
              {t("shop.userMenu.logout")}
              <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </Show>
  );
}

function AccountAvatar(props: { image?: string | null; name: string }) {
  const [loadedImage, setLoadedImage] = createSignal<string>();
  let image: HTMLImageElement | undefined;

  onSettled(() => {
    if (image?.complete && image.naturalWidth > 0) {
      setLoadedImage(props.image ?? undefined);
    }
  });

  return (
    <span class="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted">
      <span aria-hidden="true">{props.name[0]?.toUpperCase()}</span>
      <Show when={props.image} keyed>
        {(source) => (
          <img
            ref={(element) => {
              image = element;
            }}
            src={source}
            alt=""
            onLoad={() => setLoadedImage(source)}
            onError={() => setLoadedImage(undefined)}
            class={cn(
              "absolute inset-0 size-full object-cover",
              loadedImage() !== source && "invisible",
            )}
          />
        )}
      </Show>
    </span>
  );
}
