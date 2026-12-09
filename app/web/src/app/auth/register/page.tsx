"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { API_PATHS, type AuthTokens } from "@memora/shared";

import { authRequest } from "@/lib/api";
import { setTokens } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { detectBrowserTimezone } from "@/lib/timezone";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: "", email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    setApiError(null);

    try {
      const tokens = await authRequest<AuthTokens>(API_PATHS.auth.register, {
        ...data,
        timezone: detectBrowserTimezone(),
      });
      setTokens(tokens);
      router.replace(ROUTES.dashboard);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : t("auth.couldntCreateAccount"),
      );
    }
  });

  return (
    <AuthShell
      title={t("auth.registerTitle")}
      subtitle={t("auth.registerSubtitle")}
      footer={
        <>
          {t("auth.alreadyAccount")}{" "}
          <Link href="/auth/login">{t("home.signIn")}</Link>
        </>
      }
    >
      <form className="memora-auth-form" onSubmit={onSubmit} noValidate>
        {apiError ? <AuthErrorBanner message={apiError} /> : null}

        <FormField id="username" label={t("auth.username")} error={errors.username?.message}>
          <input
            id="username"
            type="text"
            autoComplete="username"
            maxLength={20}
            className={`memora-input${errors.username ? " memora-input-error" : ""}`}
            {...register("username")}
          />
        </FormField>

        <FormField id="email" label={t("auth.email")} error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`memora-input${errors.email ? " memora-input-error" : ""}`}
            {...register("email")}
          />
        </FormField>

        <FormField id="password" label={t("auth.password")} error={errors.password?.message}>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className={`memora-input${errors.password ? " memora-input-error" : ""}`}
            {...register("password")}
          />
        </FormField>

        <button
          type="submit"
          className="memora-btn memora-btn-primary memora-btn-block memora-btn-lg"
          disabled={isSubmitting}
        >
          <UserPlus size={16} strokeWidth={1.75} aria-hidden />
          {isSubmitting ? t("auth.creating") : t("auth.registerSubmit")}
        </button>
      </form>
    </AuthShell>
  );
}
