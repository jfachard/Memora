import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MemoraLogo } from "./logo";

type AuthScreenProps = {
  title: string;
  subtitle: string;
  footer?: ReactNode;
  children: ReactNode;
};

export function AuthScreen({
  title,
  subtitle,
  footer,
  children,
}: AuthScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-paper">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="flex-grow justify-center px-6 py-10"
        >
          <MemoraLogo />
          <Text className="text-center font-display text-2xl text-ink">
            {title}
          </Text>
          <Text className="mt-2 text-center font-sans text-base text-muted">
            {subtitle}
          </Text>

          <View className="mt-8 gap-4">{children}</View>

          {footer ? (
            <View className="mt-8 items-center">{footer}</View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
