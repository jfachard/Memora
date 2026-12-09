"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { API_PATHS, type AuthTokens } from "@memora/shared";

import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { PageLoading } from "@/components/ui/memora-loader";
import { authRequest } from "@/lib/api";
import { setTokens } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [apiError, setApiError] = useState<string | null>(
    token ? null : t("auth.resetPasswordMissingToken"),
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: "", confirm_password: "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    if (!token) {
      setApiError(t("auth.resetPasswordMissingToken"));
      return;
    }

    setApiError(null);
    try {
      const tokens = await authRequest<AuthTokens>(API_PATHS.auth.resetPassword, {
        token,
        new_password: data.new_password,
      });
      setTokens(tokens);
      router.replace(ROUTES.dashboard);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : t("auth.couldntResetPassword"),
      );
    }
  });

  return (
    <AuthShell
      title={t("auth.resetPasswordTitle")}
      subtitle={t("auth.resetPasswordSubtitle")}
      footer={
        <Link href={ROUTES.login}>{t("auth.forgotPasswordBack")}</Link>
      }
    >
      <form className="memora-auth-form" onSubmit={onSubmit} noValidate>
        {apiError ? <AuthErrorBanner message={apiError} /> : null}

        <FormField
          id="new_password"
          label={t("auth.newPassword")}
          error={errors.new_password?.message}
        >
          <input
            id="new_password"
            type="password"
            autoComplete="new-password"
            className={`memora-input${errors.new_password ? " memora-input-error" : ""}`}
            {...register("new_password")}
          />
        </FormField>

        <FormField
          id="confirm_password"
          label={t("auth.confirmPassword")}
          error={errors.confirm_password?.message}
        >
          <input
            id="confirm_password"
            type="password"
            autoComplete="new-password"
            className={`memora-input${errors.confirm_password ? " memora-input-error" : ""}`}
            {...register("confirm_password")}
          />
        </FormField>

        <button
          type="submit"
          className="memora-btn memora-btn-primary memora-btn-block memora-btn-lg"
          disabled={isSubmitting || !token}
        >
          <KeyRound size={16} strokeWidth={1.75} aria-hidden />
          {isSubmitting
            ? t("auth.resetPasswordSubmitting")
            : t("auth.resetPasswordSubmit")}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoading label={t("auth.preparingSession")} />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
