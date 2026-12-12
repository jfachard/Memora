import { zodResolver } from "@hookform/resolvers/zod";
import { API_PATHS, type AuthTokens } from "@memora/shared";
import { Link } from "expo-router";
import { LogIn, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { AuthScreen } from "../../src/components/auth/auth-screen";
import { TextField } from "../../src/components/auth/text-field";
import { authRequest } from "../../src/lib/api";
import { detectDeviceTimezone } from "../../src/lib/timezone";
import {
  registerSchema,
  type RegisterInput,
} from "../../src/lib/validations/auth";
import { useAuth } from "../../src/providers/auth-provider";
import { colors } from "../../src/theme/tokens";

export default function RegisterScreen() {
  const { setTokens } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    control,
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
        timezone: detectDeviceTimezone(),
      });
      await setTokens(tokens);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Couldn't create account",
      );
    }
  });

  return (
    <AuthScreen
      title="Create account"
      subtitle="Username, email, password then you're in."
      footer={
        <Link href="/auth/login" asChild>
          <Pressable className="flex-row items-center gap-1.5">
            <LogIn size={16} strokeWidth={1.75} color={colors.accent} />
            <Text className="font-sans text-base text-muted">
              Already have an account?{" "}
              <Text className="font-sans-medium text-accent">Sign in</Text>
            </Text>
          </Pressable>
        </Link>
      }
    >
      {apiError ? (
        <Text className="rounded-btn bg-learning-bg px-3 py-2.5 font-sans text-sm text-danger">
          {apiError}
        </Text>
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Username"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            maxLength={20}
            textContentType="username"
            autoComplete="username"
            error={errors.username?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Email"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            error={errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            secureTextEntry
            textContentType="newPassword"
            autoComplete="new-password"
            error={errors.password?.message}
          />
        )}
      />

      <Pressable
        onPress={() => {
          void onSubmit();
        }}
        disabled={isSubmitting}
        className={`mt-2 flex-row items-center justify-center gap-2 rounded-btn-lg bg-accent px-5 py-3.5 ${
          isSubmitting ? "opacity-70" : ""
        }`}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <UserPlus size={16} strokeWidth={1.75} color={colors.surface} />
            <Text className="font-sans-semibold text-base text-surface">
              Create account
            </Text>
          </>
        )}
      </Pressable>
    </AuthScreen>
  );
}
