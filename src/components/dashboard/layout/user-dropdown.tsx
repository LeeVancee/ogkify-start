import LogOut from "@lucide/solid/icons/log-out";
import Settings from "@lucide/solid/icons/settings";
import Store from "@lucide/solid/icons/store";
import { useQueryClient } from "@tanstack/solid-query";
import { Link, useRouter } from "@tanstack/solid-router";
import { Show } from "solid-js";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { useSessionQuery } from "@/lib/auth-hooks";

export function DashboardUserDropdown() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const sessionState = useSessionQuery();

  const handleLogout = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: async () => {
          await queryClient.cancelQueries();
          queryClient.clear();
          router.navigate({ to: "/" });
        },
      },
    });
  };

  return (
    <Show
      when={sessionState.session}
      keyed
      fallback={
        <Button variant="ghost" size="icon" disabled class="rounded-md">
          <div class="size-8 animate-pulse rounded-full bg-muted" />
        </Button>
      }
    >
      {(session) => {
        const name = session.user.name || "Admin user";
        const email = session.user.email || "No email";
        const initial = name[0]?.toUpperCase() ?? "U";
        return (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={(triggerProps) => (
                <Button
                  {...triggerProps}
                  variant="ghost"
                  size="icon"
                  class="rounded-md"
                >
                  <Avatar class="size-8">
                    {session.user.image ? (
                      <AvatarImage src={session.user.image} alt={name} />
                    ) : null}
                    <AvatarFallback>{initial}</AvatarFallback>
                  </Avatar>
                </Button>
              )}
            />
            <DropdownMenuContent align="end" class="dashboard-theme w-64">
              <DropdownMenuGroup>
                <DropdownMenuLabel class="p-0 font-normal">
                  <div class="flex items-center gap-3 px-2 py-2">
                    <Avatar class="size-9">
                      {session.user.image ? (
                        <AvatarImage src={session.user.image} alt={name} />
                      ) : null}
                      <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                    <div class="min-w-0">
                      <div class="truncate text-sm font-semibold text-foreground">
                        {name}
                      </div>
                      <div class="truncate text-xs text-muted-foreground">
                        {email}
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={(triggerProps) => (
                  <Link {...triggerProps} to="/dashboard/settings" />
                )}
              >
                <Settings class="size-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                render={(triggerProps) => <Link {...triggerProps} to="/" />}
              >
                <Store class="size-4" />
                Back to Store
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleLogout}>
                <LogOut class="size-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      }}
    </Show>
  );
}
