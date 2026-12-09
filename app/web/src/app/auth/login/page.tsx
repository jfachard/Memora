"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { API_PATHS, type AuthTokens } from "@memora/shared";

import { authRequest } from "@/lib/api";
import { setTokens } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    setApiError(null);

    try {
      const tokens = await authRequest<AuthTokens>(API_PATHS.auth.login, data);
      setTokens(tokens);
      router.replace(ROUTES.dashboard);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : t("auth.couldntSignIn"),
      );
    }
  });

  return (
    <AuthShell
      title={t("auth.signInTitle")}
      subtitle={t("auth.signInSubtitle")}
      footer={
        <>
          {t("auth.noAccount")}{" "}
          <Link href="/auth/register">{t("auth.createAccountLink")}</Link>
        </>
      }
    >
      <form className="memora-auth-form" onSubmit={onSubmit} noValidate>
        {apiError ? <AuthErrorBanner message={apiError} /> : null}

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
            autoComplete="current-password"
            className={`memora-input${errors.password ? " memora-input-error" : ""}`}
            {...register("password")}
          />
        </FormField>

        <p className="memora-text-muted" style={{ marginTop: "-4px" }}>
          <Link href={ROUTES.forgotPassword}>{t("auth.forgotPasswordLink")}</Link>
        </p>

        <button
          type="submit"
          className="memora-btn memora-btn-primary memora-btn-block memora-btn-lg"
          disabled={isSubmitting}
        >
          <LogIn size={16} strokeWidth={1.75} aria-hidden />
          {isSubmitting ? t("auth.signingIn") : t("auth.signInSubmit")}
        </button>
      </form>
    </AuthShell>
  );
}
