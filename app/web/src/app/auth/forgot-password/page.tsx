"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { API_PATHS, type ForgotPasswordResponse } from "@memora/shared";

import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormField } from "@/components/auth/form-field";
import { authRequest } from "@/lib/api";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

export default function ForgotPasswordPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    setApiError(null);
    try {
      await authRequest<ForgotPasswordResponse>(
        API_PATHS.auth.forgotPassword,
        data,
      );
      setSent(true);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : t("errors.generic"),
      );
    }
  });

  return (
    <AuthShell
      title={t("auth.forgotPasswordTitle")}
      subtitle={t("auth.forgotPasswordSubtitle")}
      footer={
        <Link href={ROUTES.login}>{t("auth.forgotPasswordBack")}</Link>
      }
    >
      {sent ? (
        <p className="memora-settings-success">{t("auth.forgotPasswordSent")}</p>
      ) : (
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

          <button
            type="submit"
            className="memora-btn memora-btn-primary memora-btn-block memora-btn-lg"
            disabled={isSubmitting}
          >
            <Mail size={16} strokeWidth={1.75} aria-hidden />
            {isSubmitting
              ? t("auth.forgotPasswordSending")
              : t("auth.forgotPasswordSubmit")}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
