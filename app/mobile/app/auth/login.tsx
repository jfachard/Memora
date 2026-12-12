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
import {
  loginSchema,
  type LoginInput,
} from "../../src/lib/validations/auth";
import { useAuth } from "../../src/providers/auth-provider";
import { colors } from "../../src/theme/tokens";

export default function LoginScreen() {
  const { setTokens } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    control,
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
      await setTokens(tokens);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : "Couldn't sign in",
      );
    }
  });

  return (
    <AuthScreen
      title="Sign in"
      subtitle="Keep your streak going."
      footer={
        <Link href="/auth/register" asChild>
          <Pressable className="flex-row items-center gap-1.5">
            <UserPlus size={16} strokeWidth={1.75} color={colors.accent} />
            <Text className="font-sans text-base text-muted">
              No account?{" "}
              <Text className="font-sans-medium text-accent">Create one</Text>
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
            textContentType="password"
            autoComplete="password"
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
            <LogIn size={16} strokeWidth={1.75} color={colors.surface} />
            <Text className="font-sans-semibold text-base text-surface">
              Sign in
            </Text>
          </>
        )}
      </Pressable>
    </AuthScreen>
  );
}
