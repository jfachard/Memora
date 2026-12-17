"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LogOut, Trash2 } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { FormField } from "@/components/auth/form-field";
import { RequireAuth } from "@/components/auth/require-auth";
import { AppHeader } from "@/components/layout/app-header";
import { PageLoading } from "@/components/ui/memora-loader";
import { API_PATHS, type AuthTokens } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { logoutSession } from "@/lib/auth";
import { clearTokens, setTokens } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import type { UserProfile } from "@/lib/types";
import {
  changePasswordSchema,
  deleteAccountSchema,
  type ChangePasswordInput,
  type DeleteAccountInput,
} from "@/lib/validations/auth";

function SettingsContent() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const deleteForm = useForm<DeleteAccountInput>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: "" },
  });

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setProfile(await apiFetch<UserProfile>(API_PATHS.auth.me));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t("errors.couldntLoad"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onChangePassword = passwordForm.handleSubmit(async (data) => {
    setPasswordSuccess(null);
    passwordForm.clearErrors("root");
    try {
      const tokens = await apiFetch<AuthTokens>(API_PATHS.auth.changePassword, {
        method: "POST",
        body: JSON.stringify({
          current_password: data.current_password,
          new_password: data.new_password,
        }),
      });
      setTokens(tokens);
      passwordForm.reset();
      setPasswordSuccess(t("auth.passwordUpdated"));
    } catch (err) {
      passwordForm.setError("root", {
        message: err instanceof Error ? err.message : t("errors.generic"),
      });
    }
  });

  const onSignOut = async () => {
    await logoutSession();
    router.replace(ROUTES.login);
  };

  const onDeleteAccount = deleteForm.handleSubmit(async (data) => {
    deleteForm.clearErrors("root");
    const ok = window.confirm(t("auth.deleteAccountHint"));
    if (!ok) return;

    try {
      await apiFetch(API_PATHS.auth.deleteAccount, {
        method: "POST",
        body: JSON.stringify({ password: data.password }),
      });
      clearTokens();
      router.replace(ROUTES.home);
    } catch (err) {
      deleteForm.setError("root", {
        message: err instanceof Error ? err.message : t("errors.generic"),
      });
    }
  });

  if (loading) {
    return <PageLoading label={t("auth.loadingAccount")} />;
  }

  const memberSince = profile
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <>
      <AppHeader active="settings" />
      <main className="memora-page">
        <div className="memora-container memora-settings">
          <div className="memora-dashboard-hero">
            <div>
              <p className="memora-kicker memora-kicker-accent">{t("auth.settings")}</p>
              <h1 className="memora-display memora-display-lg memora-dashboard-title">
                {t("auth.settingsTitle")}
              </h1>
              <p className="memora-text-muted memora-dashboard-subtitle">
                {t("auth.settingsSubtitle")}
              </p>
            </div>
          </div>

          {loadError ? (
            <div className="memora-surface memora-empty-state">
              <p className="memora-field-error">{loadError}</p>
            </div>
          ) : null}

          {profile ? (
            <>
              <section className="memora-surface memora-settings-panel">
                <h2 className="memora-section-title">{t("auth.profileSection")}</h2>
                <dl className="memora-settings-dl">
                  <div>
                    <dt>{t("auth.username")}</dt>
                    <dd>{profile.username}</dd>
                  </div>
                  <div>
                    <dt>{t("auth.email")}</dt>
                    <dd>{profile.email}</dd>
                  </div>
                  <div>
                    <dt>{t("auth.memberSince")}</dt>
                    <dd>{memberSince}</dd>
                  </div>
                  <div>
                    <dt>{t("auth.timezone")}</dt>
                    <dd>{profile.timezone}</dd>
                  </div>
                </dl>
              </section>

              <section className="memora-surface memora-settings-panel">
                <h2 className="memora-section-title">{t("auth.sessionSection")}</h2>
                <p className="memora-text-muted">{t("auth.sessionSectionHint")}</p>
                <button
                  type="button"
                  className="memora-btn memora-btn-secondary"
                  onClick={() => void onSignOut()}
                >
                  <LogOut size={16} strokeWidth={1.75} aria-hidden />
                  {t("auth.signOut")}
                </button>
              </section>

              <section className="memora-surface memora-settings-panel">
                <h2 className="memora-section-title">{t("auth.passwordSection")}</h2>
                <form className="memora-auth-form" onSubmit={onChangePassword} noValidate>
                  {passwordForm.formState.errors.root?.message ? (
                    <AuthErrorBanner
                      message={passwordForm.formState.errors.root.message}
                    />
                  ) : null}
                  {passwordSuccess ? (
                    <p className="memora-settings-success">{passwordSuccess}</p>
                  ) : null}

                  <FormField
                    id="current_password"
                    label={t("auth.currentPassword")}
                    error={passwordForm.formState.errors.current_password?.message}
                  >
                    <input
                      id="current_password"
                      type="password"
                      autoComplete="current-password"
                      className={`memora-input${passwordForm.formState.errors.current_password ? " memora-input-error" : ""}`}
                      {...passwordForm.register("current_password")}
                    />
                  </FormField>

                  <FormField
                    id="new_password"
                    label={t("auth.newPassword")}
                    error={passwordForm.formState.errors.new_password?.message}
                  >
                    <input
                      id="new_password"
                      type="password"
                      autoComplete="new-password"
                      className={`memora-input${passwordForm.formState.errors.new_password ? " memora-input-error" : ""}`}
                      {...passwordForm.register("new_password")}
                    />
                  </FormField>

                  <FormField
                    id="confirm_password"
                    label={t("auth.confirmPassword")}
                    error={passwordForm.formState.errors.confirm_password?.message}
                  >
                    <input
                      id="confirm_password"
                      type="password"
                      autoComplete="new-password"
                      className={`memora-input${passwordForm.formState.errors.confirm_password ? " memora-input-error" : ""}`}
                      {...passwordForm.register("confirm_password")}
                    />
                  </FormField>

                  <button
                    type="submit"
                    className="memora-btn memora-btn-primary"
                    disabled={passwordForm.formState.isSubmitting}
                  >
                    <KeyRound size={16} strokeWidth={1.75} aria-hidden />
                    {passwordForm.formState.isSubmitting
                      ? t("auth.updatingPassword")
                      : t("auth.updatePassword")}
                  </button>
                </form>
              </section>

              <section className="memora-surface memora-settings-panel memora-settings-danger">
                <h2 className="memora-section-title">{t("auth.dangerSection")}</h2>
                <p className="memora-text-muted">{t("auth.deleteAccountHint")}</p>
                <p className="memora-text-muted">{t("auth.deleteAccountConfirm")}</p>
                <form className="memora-auth-form" onSubmit={onDeleteAccount} noValidate>
                  {deleteForm.formState.errors.root?.message ? (
                    <AuthErrorBanner
                      message={deleteForm.formState.errors.root.message}
                    />
                  ) : null}
                  <FormField
                    id="delete_password"
                    label={t("auth.password")}
                    error={deleteForm.formState.errors.password?.message}
                  >
                    <input
                      id="delete_password"
                      type="password"
                      autoComplete="current-password"
                      className={`memora-input${deleteForm.formState.errors.password ? " memora-input-error" : ""}`}
                      {...deleteForm.register("password")}
                    />
                  </FormField>
                  <button
                    type="submit"
                    className="memora-btn memora-btn-danger"
                    disabled={deleteForm.formState.isSubmitting}
                  >
                    <Trash2 size={16} strokeWidth={1.75} aria-hidden />
                    {deleteForm.formState.isSubmitting
                      ? t("auth.deletingAccount")
                      : t("auth.deleteAccountSubmit")}
                  </button>
                </form>
              </section>
            </>
          ) : null}
        </div>
      </main>
    </>
  );
}

export default function SettingsPage() {
  return (
    <RequireAuth>
      <SettingsContent />
    </RequireAuth>
  );
}
