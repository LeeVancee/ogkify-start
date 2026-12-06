import LoaderCircle from "@lucide/solid/icons/loader-circle";
import Lock from "@lucide/solid/icons/lock";
import Mail from "@lucide/solid/icons/mail";
import User from "@lucide/solid/icons/user";
import { useQueryClient } from "@tanstack/solid-query";
import { createFileRoute, Link, useRouter } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { toast } from "solid-sonner";
import { z } from "zod";

import {
  createValidatedForm,
  FormField,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";
import { authQueryKeys } from "@/lib/auth-query";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/(auth)/signup")({
  component: RouteComponent,
});

function fieldInputClass() {
  return "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-slate-950 focus:outline-none focus:ring-4 focus:ring-slate-950/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";
}

function RouteComponent() {
  const { t } = useI18n();
  const [isPending, setIsPending] = createSignal(false);
  const [error, setError] = createSignal("");
  const router = useRouter();
  const returnToRoute = Route.useSearch();
  const queryClient = useQueryClient();

  const formSchema = () =>
    z.object({
      name: z.string().min(1, { message: t("auth.signup.nameRequired") }),
      email: z
        .string()
        .min(1, { message: t("auth.signup.emailRequired") })
        .email({ message: t("auth.signup.emailInvalid") }),
      password: z.string().min(6, {
        message: t("auth.signup.passwordMin"),
      }),
    });

  type SignupFormValues = z.infer<ReturnType<typeof formSchema>>;

  const form = createValidatedForm(() => formSchema());

  const handleSubmit = async (values: SignupFormValues) => {
    setError("");

    await authClient.signUp.email(
      {
        email: values.email,
        name: values.name,
        password: values.password,
      },
      {
        onRequest: () => {
          setIsPending(true);
        },
        onSuccess: async () => {
          setIsPending(false);
          toast.success(t("auth.signup.success"));
          await queryClient.invalidateQueries({
            queryKey: authQueryKeys.session(),
          });
          router.navigate({
            to: "/login",
            search: { redirect: returnToRoute().redirect },
          });
        },
        onError: (ctx) => {
          setIsPending(false);
          if (!ctx.error.message) {
            throw new Error("Signup failed without an error message");
          }
          setError(ctx.error.message);
          toast.error(ctx.error.message);
        },
      },
    );
  };

  return (
    <div>
      <div class="mb-7">
        <h1 class="text-[2.1rem] font-semibold tracking-tight text-slate-950">
          {t("auth.signup.title")}
        </h1>
        <p class="mt-2 text-sm leading-6 text-slate-500">
          {t("auth.signup.subtitle")}
        </p>
      </div>

      <form
        novalidate
        ref={form.setElement}
        onInput={form.onInput}
        onSubmit={form.submit(handleSubmit)}
        class="space-y-5"
      >
        <FormField id="name" name="name" errors={form.errors()}>
          {(field) => (
            <div class="grid gap-2">
              <FormLabel
                for="name"
                class="mb-2 block text-sm font-medium text-slate-800"
              >
                {t("auth.signup.namePlaceholder")}
              </FormLabel>

              <div class="relative">
                <User class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={t("auth.signup.namePlaceholder")}
                  class={`${fieldInputClass()} pl-11`}
                  disabled={isPending()}
                  autocomplete="name"
                  {...field}
                />
              </div>

              <FormMessage class="mt-2 text-sm text-destructive" />
            </div>
          )}
        </FormField>

        <FormField id="email" name="email" errors={form.errors()}>
          {(field) => (
            <div class="grid gap-2">
              <FormLabel
                for="email"
                class="mb-2 block text-sm font-medium text-slate-800"
              >
                {t("auth.signup.emailPlaceholder")}
              </FormLabel>

              <div class="relative">
                <Mail class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  class={`${fieldInputClass()} pl-11`}
                  disabled={isPending()}
                  autocomplete="email"
                  {...field}
                />
              </div>

              <FormMessage class="mt-2 text-sm text-destructive" />
            </div>
          )}
        </FormField>

        <FormField id="password" name="password" errors={form.errors()}>
          {(field) => (
            <div class="grid gap-2">
              <FormLabel
                for="password"
                class="mb-2 block text-sm font-medium text-slate-800"
              >
                {t("auth.signup.passwordPlaceholder")}
              </FormLabel>

              <div class="relative">
                <Lock class="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder={t("auth.signup.passwordPlaceholder")}
                  class={`${fieldInputClass()} pl-11`}
                  disabled={isPending()}
                  autocomplete="new-password"
                  {...field}
                />
              </div>

              <FormMessage class="mt-2 text-sm text-destructive" />
            </div>
          )}
        </FormField>

        <button
          type="submit"
          disabled={isPending()}
          class="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0d0d12] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending() ? (
            <>
              <LoaderCircle class="h-4 w-4 animate-spin" />
              {t("auth.signup.submitting")}
            </>
          ) : (
            <>{t("auth.signup.submit")}</>
          )}
        </button>
      </form>

      {error() ? (
        <p class="mt-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error()}
        </p>
      ) : null}

      <p class="mt-6 text-center text-sm text-slate-700">
        {t("auth.signup.existingAccountPrompt")}{" "}
        <Link
          to="/login"
          search={{ redirect: returnToRoute().redirect }}
          class="font-medium text-slate-950 transition-colors hover:text-slate-500"
        >
          {t("auth.signup.loginLink")}
        </Link>
      </p>
    </div>
  );
}
