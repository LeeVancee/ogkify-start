import Loader2 from "@lucide/solid/icons/loader-circle";
import User from "@lucide/solid/icons/user";
import { useMutation, useQueryClient } from "@tanstack/solid-query";
import { createFileRoute, redirect, useRouter } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { toast } from "solid-sonner";
import { z } from "zod";

import { ShopProfilePending } from "@/components/shop/shop-pending";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FormDescription,
  createValidatedForm,
  FormField,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { getSession } from "@/server/getSession";

export const Route = createFileRoute("/(shop)/profile")({
  component: ProfilePage,
  pendingComponent: ShopProfilePending,
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }

    return { session };
  },
});

type ProfileFormValues = {
  name: string;
  image?: string | null;
};

type PasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

function createProfileSchemas(t: ReturnType<typeof useI18n>["t"]) {
  return {
    profileFormSchema: z.object({
      name: z
        .string()
        .min(2, { message: t("shop.profile.validation.nameMin") }),
      image: z.string().nullable().optional(),
    }),
    passwordFormSchema: z
      .object({
        currentPassword: z
          .string()
          .min(6, { message: t("shop.profile.validation.currentPasswordMin") }),
        newPassword: z
          .string()
          .min(6, { message: t("shop.profile.validation.newPasswordMin") }),
        confirmPassword: z
          .string()
          .min(6, { message: t("shop.profile.validation.confirmPasswordMin") }),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: t("shop.profile.validation.passwordsMismatch"),
        path: ["confirmPassword"],
      }),
  };
}

function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = createSignal("profile");
  const sessionRoute = Route.useRouteContext();
  const { t } = useI18n();
  const schemas = () => createProfileSchemas(t);

  if (!sessionRoute().session.user.name) {
    throw new Error("Authenticated user name is required");
  }

  if (!sessionRoute().session.user.email) {
    throw new Error("Authenticated user email is required");
  }

  // update user profile mutation
  const updateProfileMutation = useMutation(() => ({
    mutationFn: async (values: ProfileFormValues) => {
      const result = await authClient.updateUser(values);
      if (result.error) {
        throw new Error(result.error.message || t("shop.profile.updateFailed"));
      }
      return result.data;
    },
    onSuccess: (_, values) => {
      profileForm.markClean({ name: values.name, image: values.image ?? "" });
      void queryClient.invalidateQueries();
      void router.invalidate();
      toast.success(t("shop.profile.profileUpdated"));
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : t("shop.profile.updateFailed"),
      );
    },
  }));

  // change password mutation
  const changePasswordMutation = useMutation(() => ({
    mutationFn: async (values: PasswordFormValues) => {
      return await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true, // revoke other sessions
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(t("shop.profile.passwordChanged"));
      passwordForm.reset();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : t("shop.profile.passwordChangeFailed"),
      );
    },
  }));

  // user profile form
  const profileForm = createValidatedForm(
    () => schemas().profileFormSchema,
    () => ({
      name: sessionRoute().session.user.name,
      image: sessionRoute().session.user.image ?? "",
    }),
  );

  // password change form
  const passwordForm = createValidatedForm(() => schemas().passwordFormSchema);

  // update user profile
  const onProfileSubmit = (values: ProfileFormValues) => {
    updateProfileMutation.mutate(values);
  };

  // change password
  const onPasswordSubmit = (values: PasswordFormValues) => {
    changePasswordMutation.mutate(values);
  };

  return (
    <div class="container mx-auto max-w-4xl px-4 py-10">
      <h1 class="mb-8 text-3xl font-bold">{t("shop.profile.title")}</h1>

      <Tabs
        value={activeTab()}
        onValueChange={(tab) => {
          if (tab) setActiveTab(tab);
        }}
        class="space-y-8"
      >
        <TabsList>
          <TabsTrigger value="profile">{t("shop.profile.profile")}</TabsTrigger>
          <TabsTrigger value="security">
            {t("shop.profile.security")}
          </TabsTrigger>
        </TabsList>

        {/* user profile */}
        <TabsContent value="profile" keepMounted>
          <Card>
            <CardHeader>
              <CardTitle>{t("shop.profile.profileInformation")}</CardTitle>
              <CardDescription>
                {t("shop.profile.profileDescription")}
              </CardDescription>
            </CardHeader>

            <form
              ref={profileForm.setElement}
              onInput={profileForm.onInput}
              onSubmit={profileForm.submit(onProfileSubmit)}
            >
              <CardContent class="space-y-6">
                {/* user avatar */}
                <div class="flex flex-col items-center space-y-4 sm:flex-row sm:items-start sm:space-x-6 sm:space-y-0">
                  <Avatar class="h-24 w-24">
                    {sessionRoute().session.user.image ? (
                      <AvatarImage
                        src={sessionRoute().session.user.image ?? undefined}
                        alt={sessionRoute().session.user.name}
                      />
                    ) : null}
                    <AvatarFallback class="text-2xl">
                      {sessionRoute()
                        .session.user.name.charAt(0)
                        .toUpperCase() || <User />}
                    </AvatarFallback>
                  </Avatar>
                  <div class="space-y-2">
                    <FormField
                      id="image"
                      name="image"
                      errors={profileForm.errors()}
                    >
                      {(field) => (
                        <div class="grid gap-2">
                          <FormLabel>
                            {t("shop.profile.profilePicture")}
                          </FormLabel>

                          <Input
                            placeholder="https://example.com/avatar.jpg"
                            {...field}
                            value={sessionRoute().session.user.image ?? ""}
                          />

                          <FormDescription>
                            {t("shop.profile.profilePictureDescription")}
                          </FormDescription>
                          <FormMessage />
                        </div>
                      )}
                    </FormField>
                  </div>
                </div>

                {/* user name */}
                <FormField id="name" name="name" errors={profileForm.errors()}>
                  {(field) => (
                    <div class="grid gap-2">
                      <FormLabel>{t("shop.profile.name")}</FormLabel>

                      <Input
                        {...field}
                        value={sessionRoute().session.user.name}
                      />

                      <FormDescription>
                        {t("shop.profile.nameDescription")}
                      </FormDescription>
                      <FormMessage />
                    </div>
                  )}
                </FormField>

                {/* email (read only) */}
                <div class="space-y-2">
                  <FormLabel for="profile-email">
                    {t("shop.profile.email")}
                  </FormLabel>
                  <Input
                    id="profile-email"
                    value={sessionRoute().session.user.email}
                    disabled
                    readonly
                  />
                  <p class="text-sm text-muted-foreground">
                    {t("shop.profile.emailDescription")}
                  </p>
                </div>
              </CardContent>
              <CardFooter class="mt-6 flex justify-end pt-6 border-t">
                <Button
                  type="submit"
                  disabled={
                    updateProfileMutation.isPending || !profileForm.dirty()
                  }
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                      {t("shop.profile.saving")}
                    </>
                  ) : (
                    t("shop.profile.saveChanges")
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* security settings */}
        <TabsContent value="security" keepMounted>
          <Card>
            <CardHeader>
              <CardTitle>{t("shop.profile.changePassword")}</CardTitle>
              <CardDescription>
                {t("shop.profile.passwordDescription")}
              </CardDescription>
            </CardHeader>

            <form
              ref={passwordForm.setElement}
              onInput={passwordForm.onInput}
              onSubmit={passwordForm.submit(onPasswordSubmit)}
            >
              <CardContent class="space-y-4">
                {/* current password */}
                <FormField
                  id="currentPassword"
                  name="currentPassword"
                  errors={passwordForm.errors()}
                >
                  {(field) => (
                    <div class="grid gap-2">
                      <FormLabel>{t("shop.profile.currentPassword")}</FormLabel>

                      <Input type="password" {...field} />

                      <FormMessage />
                    </div>
                  )}
                </FormField>

                {/* new password */}
                <FormField
                  id="newPassword"
                  name="newPassword"
                  errors={passwordForm.errors()}
                >
                  {(field) => (
                    <div class="grid gap-2">
                      <FormLabel>{t("shop.profile.newPassword")}</FormLabel>

                      <Input type="password" {...field} />

                      <FormDescription>
                        {t("shop.profile.passwordRequirement")}
                      </FormDescription>
                      <FormMessage />
                    </div>
                  )}
                </FormField>

                {/* confirm new password */}
                <FormField
                  id="confirmPassword"
                  name="confirmPassword"
                  errors={passwordForm.errors()}
                >
                  {(field) => (
                    <div class="grid gap-2">
                      <FormLabel>
                        {t("shop.profile.confirmNewPassword")}
                      </FormLabel>

                      <Input type="password" {...field} />

                      <FormMessage />
                    </div>
                  )}
                </FormField>
              </CardContent>
              <CardFooter class="mt-6 flex justify-end pt-6 border-t">
                <Button
                  type="submit"
                  disabled={
                    changePasswordMutation.isPending || !passwordForm.dirty()
                  }
                >
                  {changePasswordMutation.isPending ? (
                    <>
                      <Loader2 class="mr-2 h-4 w-4 animate-spin" />
                      {t("shop.profile.changing")}
                    </>
                  ) : (
                    t("shop.profile.changePassword")
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
