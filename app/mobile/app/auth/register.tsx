import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { ScreenStub } from "../../src/components/screen-stub";
import { useAuth } from "../../src/providers/auth-provider";

export default function RegisterScreen() {
  const { setTokens } = useAuth();

  return (
    <ScreenStub
      title="Register"
      subtitle="Stub — real form in #14"
    >
      <View className="mt-10 gap-4">
        <Pressable
          onPress={() => {
            void setTokens({
              access_token: "dev-access-token",
              refresh_token: "dev-refresh-token",
            });
          }}
          className="rounded-btn-lg bg-accent px-5 py-3.5"
        >
          <Text className="text-center font-sans-semibold text-base text-surface">
            Simulate register
          </Text>
        </Pressable>

        <Link href="/auth/login" asChild>
          <Pressable>
            <Text className="text-center font-sans-medium text-base text-accent">
              Already have an account?
            </Text>
          </Pressable>
        </Link>
      </View>
    </ScreenStub>
  );
}
