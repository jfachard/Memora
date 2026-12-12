import { zodResolver } from "@hookform/resolvers/zod";
import { API_PATHS, type AuthTokens, type UserProfile } from "@memora/shared";
import { useFocusEffect } from "expo-router";
import {
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  Trash2,
  Settings,
  UserRound,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TextField } from "../../../src/components/auth/text-field";
import { PageLoading } from "../../../src/components/ui/memora-loader";
import { apiFetch } from "../../../src/lib/api";
import {
  changePasswordSchema,
  deleteAccountSchema,
  type ChangePasswordInput,
  type DeleteAccountInput,
} from "../../../src/lib/validations/auth";
import { useAuth } from "../../../src/providers/auth-provider";
import { colors } from "../../../src/theme/tokens";

export default function SettingsScreen() {
  const { setTokens, clearTokens } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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
      setLoadError(err instanceof Error ? err.message : "Couldn't load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onChangePassword = passwordForm.handleSubmit(async (data) => {
    setPasswordSuccess(null);
    setPasswordError(null);
    try {
      const tokens = await apiFetch<AuthTokens>(API_PATHS.auth.changePassword, {
        method: "POST",
        body: JSON.stringify({
          current_password: data.current_password,
          new_password: data.new_password,
        }),
      });
      await setTokens(tokens);
      passwordForm.reset();
      setPasswordSuccess("Password updated");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Something went wrong");
    }
  });

  const runDelete = async (password: string) => {
    setDeleteError(null);
    try {
      await apiFetch(API_PATHS.auth.deleteAccount, {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      await clearTokens();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const onDeleteAccount = deleteForm.handleSubmit(async (data) => {
    Alert.alert(
      "Delete account?",
      "This permanently deletes your account, decks, and review history.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void runDelete(data.password);
          },
        },
      ],
    );
  });

  const signOut = async () => {
    try {
      await apiFetch(API_PATHS.auth.logout, { method: "POST" });
    } catch {
      // clear local anyway
    }
    await clearTokens();
  };

  const memberSince = profile
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-paper" edges={["top", "left", "right"]}>
        <PageLoading label="Loading account…" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={["top", "left", "right"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="grow px-5 pb-10 pt-4"
      >
        <View className="mb-5">
          <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
            Account
          </Text>
          <View className="mt-1 flex-row items-center gap-2.5">
            <Settings size={28} strokeWidth={1.5} color={colors.ink} />
            <Text className="font-display text-3xl text-ink">Settings</Text>
          </View>
          <Text className="mt-2 font-sans text-base text-muted">
            Profile, password, and account controls.
          </Text>
        </View>

        {loadError ? (
          <View className="mb-5 rounded-card border border-danger/20 bg-learning-bg px-4 py-3">
            <Text className="font-sans text-sm text-danger">{loadError}</Text>
            <Pressable
              onPress={() => {
                void load();
              }}
              className="mt-3 flex-row items-center gap-1.5 self-start rounded-btn bg-chrome px-3 py-2"
            >
              <RefreshCw size={14} strokeWidth={1.75} color={colors.ink} />
              <Text className="font-sans-medium text-sm text-ink">Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {!loading && profile ? (
          <View className="gap-5">
            <View className="rounded-card border border-chrome bg-surface px-4 py-4">
              <Text className="mb-3 font-display text-xl text-ink">Profile</Text>
              <View className="gap-3">
                <View>
                  <Text className="font-sans text-xs text-muted">Username</Text>
                  <View className="mt-1 flex-row items-center gap-2">
                    <UserRound size={14} strokeWidth={1.75} color={colors.muted} />
                    <Text className="font-sans-medium text-base text-ink">
                      {profile.username}
                    </Text>
                  </View>
                </View>
                <View>
                  <Text className="font-sans text-xs text-muted">Email</Text>
                  <View className="mt-1 flex-row items-center gap-2">
                    <Mail size={14} strokeWidth={1.75} color={colors.muted} />
                    <Text className="font-sans text-base text-ink">
                      {profile.email}
                    </Text>
                  </View>
                </View>
                <View>
                  <Text className="font-sans text-xs text-muted">Member since</Text>
                  <Text className="mt-1 font-sans text-base text-ink">
                    {memberSince}
                  </Text>
                </View>
                <View>
                  <Text className="font-sans text-xs text-muted">Timezone</Text>
                  <Text className="mt-1 font-sans text-base text-ink">
                    {profile.timezone}
                  </Text>
                </View>
              </View>
            </View>

            <View className="rounded-card border border-chrome bg-surface px-4 py-4">
              <Text className="mb-3 font-display text-xl text-ink">Password</Text>

              {passwordError ? (
                <Text className="mb-3 rounded-btn bg-learning-bg px-3 py-2 font-sans text-sm text-danger">
                  {passwordError}
                </Text>
              ) : null}
              {passwordSuccess ? (
                <Text className="mb-3 rounded-btn bg-accent-soft px-3 py-2 font-sans text-sm text-accent-ink">
                  {passwordSuccess}
                </Text>
              ) : null}

              <View className="gap-3">
                <Controller
                  control={passwordForm.control}
                  name="current_password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      label="Current password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="password"
                      autoComplete="password"
                      error={
                        passwordForm.formState.errors.current_password?.message
                      }
                    />
                  )}
                />
                <Controller
                  control={passwordForm.control}
                  name="new_password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      label="New password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="new-password"
                      error={passwordForm.formState.errors.new_password?.message}
                    />
                  )}
                />
                <Controller
                  control={passwordForm.control}
                  name="confirm_password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextField
                      label="Confirm password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="new-password"
                      error={
                        passwordForm.formState.errors.confirm_password?.message
                      }
                    />
                  )}
                />

                <Pressable
                  onPress={() => {
                    void onChangePassword();
                  }}
                  disabled={passwordForm.formState.isSubmitting}
                  className={`mt-1 flex-row items-center justify-center gap-2 rounded-btn bg-accent px-4 py-3 ${
                    passwordForm.formState.isSubmitting ? "opacity-70" : ""
                  }`}
                >
                  {passwordForm.formState.isSubmitting ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <>
                      <KeyRound
                        size={16}
                        strokeWidth={1.75}
                        color={colors.surface}
                      />
                      <Text className="font-sans-semibold text-sm text-surface">
                        Update password
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>

            <View className="rounded-card border border-danger/25 bg-surface px-4 py-4">
              <Text className="mb-2 font-display text-xl text-danger">
                Danger zone
              </Text>
              <Text className="mb-3 font-sans text-sm text-muted">
                Delete your account permanently. Enter your password to confirm.
              </Text>

              {deleteError ? (
                <Text className="mb-3 rounded-btn bg-learning-bg px-3 py-2 font-sans text-sm text-danger">
                  {deleteError}
                </Text>
              ) : null}

              <Controller
                control={deleteForm.control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label="Password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry
                    textContentType="password"
                    autoComplete="password"
                    error={deleteForm.formState.errors.password?.message}
                  />
                )}
              />

              <Pressable
                onPress={() => {
                  void onDeleteAccount();
                }}
                disabled={deleteForm.formState.isSubmitting}
                className={`mt-4 flex-row items-center justify-center gap-2 rounded-btn bg-danger px-4 py-3 ${
                  deleteForm.formState.isSubmitting ? "opacity-70" : ""
                }`}
              >
                {deleteForm.formState.isSubmitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Trash2 size={16} strokeWidth={1.75} color={colors.surface} />
                    <Text className="font-sans-semibold text-sm text-surface">
                      Delete account
                    </Text>
                  </>
                )}
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                void signOut();
              }}
              className="flex-row items-center justify-center gap-2 rounded-btn-lg bg-chrome px-5 py-3.5"
            >
              <LogOut size={16} strokeWidth={1.75} color={colors.ink} />
              <Text className="font-sans-semibold text-base text-ink">
                Sign out
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
