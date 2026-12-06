import AlertCircle from "@lucide/solid/icons/circle-exclamation-point";
import LoaderCircle from "@lucide/solid/icons/loader-circle";
import Lock from "@lucide/solid/icons/lock";
import Save from "@lucide/solid/icons/save";
import Shield from "@lucide/solid/icons/shield";
import User from "@lucide/solid/icons/user";
import type { JSX } from "@solidjs/web";
import { useQueryClient } from "@tanstack/solid-query";
import { useRouter } from "@tanstack/solid-router";
import { createMemo, createSignal, Show } from "solid-js";

import { CloudinaryImageUpload } from "@/components/dashboard/forms/cloudinary-image-upload";
import { DashboardPageShell } from "@/components/dashboard/layout/page-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminQueryKeys } from "@/lib/admin/query-options";
import { authClient } from "@/lib/auth-client";
import { useSessionQuery } from "@/lib/auth-hooks";
import { useI18n } from "@/lib/i18n";

interface SettingsSession {
  user: {
    name: string;
    email: string;
    image?: string | null;
    role?: string | null;
  };
}

interface DashboardSettingsPageProps {
  initialSession: SettingsSession | null;
}

function useSettingsState(session: SettingsSession | null) {
  const [profileValues, setProfileValues] = createSignal({
    name: session?.user.name ?? "",
    image: session?.user.image ?? "",
  });
  const [passwordValues, setPasswordValues] = createSignal({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profilePending, setProfilePending] = createSignal(false);
  const [passwordPending, setPasswordPending] = createSignal(false);
  const [profileMessage, setProfileMessage] = createSignal("");
  const [passwordMessage, setPasswordMessage] = createSignal("");
  const [profileError, setProfileError] = createSignal("");
  const [passwordError, setPasswordError] = createSignal("");

  return {
    profileValues,
    setProfileValues,
    passwordValues,
    setPasswordValues,
    profilePending,
    setProfilePending,
    passwordPending,
    setPasswordPending,
    profileMessage,
    setProfileMessage,
    passwordMessage,
    setPasswordMessage,
    profileError,
    setProfileError,
    passwordError,
    setPasswordError,
  };
}

export function DashboardSettingsPage(props: DashboardSettingsPageProps) {
  const { t } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();
  const sessionQuery = useSessionQuery();
  const session = createMemo(
    () => sessionQuery.session ?? props.initialSession,
  );
  const {
    profileValues,
    passwordValues,
    profilePending,
    passwordPending,
    profileMessage,
    passwordMessage,
    profileError,
    passwordError,
    setProfileValues,
    setPasswordValues,
    setProfilePending,
    setPasswordPending,
    setProfileMessage,
    setPasswordMessage,
    setProfileError,
    setPasswordError,
  } = useSettingsState(session());

  async function handleProfileSubmit(event: SubmitEvent) {
    event.preventDefault();
    setProfileError("");
    setProfileMessage("");

    const name = profileValues().name.trim();
    if (name.length < 2) {
      setProfileError(t("dashboard.settings.nameMin"));
      return;
    }

    await authClient.updateUser(
      {
        name,
        image: profileValues().image.trim() || null,
      },
      {
        onRequest: () => {
          setProfilePending(true);
        },
        onSuccess: async () => {
          setProfilePending(false);
          setProfileMessage(t("dashboard.settings.profileUpdated"));
          await Promise.all([
            sessionQuery.refetch(),
            queryClient.invalidateQueries({
              queryKey: adminQueryKeys.session(),
            }),
            router.invalidate(),
          ]);
        },
        onError: (ctx) => {
          setProfilePending(false);
          setProfileError(
            ctx.error.message || t("dashboard.settings.profileUpdateFailed"),
          );
        },
      },
    );
  }

  async function handlePasswordSubmit(event: SubmitEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (
      passwordValues().currentPassword.length < 6 ||
      passwordValues().newPassword.length < 6 ||
      passwordValues().confirmPassword.length < 6
    ) {
      setPasswordError(t("dashboard.settings.passwordMin"));
      return;
    }

    if (passwordValues().newPassword !== passwordValues().confirmPassword) {
      setPasswordError(t("dashboard.settings.passwordMismatch"));
      return;
    }

    await authClient.changePassword(
      {
        currentPassword: passwordValues().currentPassword,
        newPassword: passwordValues().newPassword,
        revokeOtherSessions: true,
      },
      {
        onRequest: () => {
          setPasswordPending(true);
        },
        onSuccess: () => {
          setPasswordPending(false);
          setPasswordMessage(t("dashboard.settings.passwordChanged"));
          setPasswordValues({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });
        },
        onError: (ctx) => {
          setPasswordPending(false);
          setPasswordError(
            ctx.error.message || t("dashboard.settings.passwordChangeFailed"),
          );
        },
      },
    );
  }

  const userInitial = createMemo(
    () => session()?.user.name?.[0]?.toUpperCase() ?? "U",
  );

  return (
    <DashboardPageShell title={t("dashboard.nav.settings")}>
      <div class="grid h-full min-h-0 gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <form
          onSubmit={handleProfileSubmit}
          class="dashboard-panel flex min-h-0 flex-col gap-4 p-4 md:p-5"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 text-sm font-semibold">
                <User class="size-4" />
                {t("dashboard.settings.profile")}
              </div>
            </div>
            <Button type="submit" disabled={profilePending()} class="gap-2">
              {profilePending() ? (
                <LoaderCircle class="size-4 animate-spin" />
              ) : (
                <Save class="size-4" />
              )}
              {t("dashboard.settings.saveProfile")}
            </Button>
          </div>

          <div class="grid flex-1 content-start gap-5 lg:grid-cols-[12rem_minmax(0,1fr)]">
            <div class="dashboard-subpanel h-fit p-4">
              <Avatar class="mx-auto size-20">
                {profileValues().image ? (
                  <AvatarImage
                    src={profileValues().image}
                    alt={profileValues().name}
                  />
                ) : null}
                <AvatarFallback class="text-2xl">
                  {userInitial()}
                </AvatarFallback>
              </Avatar>
              <div class="mt-4 text-center">
                <div class="font-medium">
                  {session()?.user.name ?? t("dashboard.settings.adminUser")}
                </div>
                <div class="mt-1 truncate text-xs text-muted-foreground">
                  {session()?.user.email ?? t("dashboard.settings.noEmail")}
                </div>
              </div>
            </div>

            <div class="space-y-5">
              <Field label={t("dashboard.settings.name")}>
                <Input
                  value={profileValues().name}
                  onInput={(event) =>
                    setProfileValues((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  disabled={profilePending()}
                  placeholder={t("dashboard.settings.yourName")}
                />
              </Field>

              <Field label={t("dashboard.settings.avatar")}>
                <CloudinaryImageUpload
                  value={profileValues().image ? [profileValues().image] : []}
                  onChange={(images) =>
                    setProfileValues((current) => ({
                      ...current,
                      image: images[0] ?? "",
                    }))
                  }
                  maxFiles={1}
                  disabled={profilePending()}
                  imageAlt={
                    profileValues().name ||
                    t("dashboard.settings.profileAvatar")
                  }
                  showPreview={false}
                />
              </Field>

              <div class="grid gap-4 sm:grid-cols-2">
                <Field label={t("dashboard.settings.email")}>
                  <Input
                    value={session()?.user.email ?? ""}
                    disabled
                    readonly
                  />
                </Field>
                <Field label={t("dashboard.settings.role")}>
                  <Input
                    value={session()?.user.role ?? "user"}
                    disabled
                    readonly
                  />
                </Field>
              </div>

              <FormMessage message={profileMessage()} error={profileError()} />
            </div>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          class="dashboard-panel flex flex-col gap-4 p-4 md:p-5"
        >
          <div>
            <div class="flex items-center gap-2 text-sm font-semibold">
              <Shield class="size-4" />
              {t("dashboard.settings.security")}
            </div>
          </div>

          <div class="space-y-4">
            <Field label={t("dashboard.settings.currentPassword")}>
              <PasswordInput
                value={passwordValues().currentPassword}
                disabled={passwordPending()}
                onChange={(value) =>
                  setPasswordValues((current) => ({
                    ...current,
                    currentPassword: value,
                  }))
                }
              />
            </Field>
            <Field label={t("dashboard.settings.newPassword")}>
              <PasswordInput
                value={passwordValues().newPassword}
                disabled={passwordPending()}
                onChange={(value) =>
                  setPasswordValues((current) => ({
                    ...current,
                    newPassword: value,
                  }))
                }
              />
            </Field>
            <Field label={t("dashboard.settings.confirmNewPassword")}>
              <PasswordInput
                value={passwordValues().confirmPassword}
                disabled={passwordPending()}
                onChange={(value) =>
                  setPasswordValues((current) => ({
                    ...current,
                    confirmPassword: value,
                  }))
                }
              />
            </Field>
          </div>

          <FormMessage message={passwordMessage()} error={passwordError()} />

          <Button
            type="submit"
            disabled={passwordPending()}
            class="mt-auto gap-2"
          >
            {passwordPending() ? (
              <LoaderCircle class="size-4 animate-spin" />
            ) : (
              <Lock class="size-4" />
            )}
            {t("dashboard.settings.changePassword")}
          </Button>
        </form>
      </div>
    </DashboardPageShell>
  );
}

function Field(props: { label: string; children: JSX.Element }) {
  return (
    <label class="block space-y-2">
      <span class="text-sm font-medium">{props.label}</span>
      {props.children}
    </label>
  );
}

function PasswordInput(props: {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      type="password"
      value={props.value}
      disabled={props.disabled}
      onInput={(event) => props.onChange(event.target.value)}
      minlength={6}
    />
  );
}

function FormMessage(props: { message: string; error: string }) {
  return (
    <Show when={props.message || props.error}>
      <div
        role={props.error ? "alert" : "status"}
        class={
          props.error
            ? "flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            : "rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
        }
      >
        {props.error ? <AlertCircle class="mt-0.5 size-4 shrink-0" /> : null}
        <span>{props.error || props.message}</span>
      </div>
    </Show>
  );
}
