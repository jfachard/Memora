import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { ScreenStub } from "../../src/components/screen-stub";
import { useAuth } from "../../src/providers/auth-provider";

export default function LoginScreen() {
  const { setTokens } = useAuth();

  return (
    <ScreenStub
      title="Memora"
      subtitle="Login stub — real form in #14"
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
            Simulate login
          </Text>
        </Pressable>

        <Link href="/auth/register" asChild>
          <Pressable className="rounded-btn-lg bg-accent-soft px-5 py-3.5">
            <Text className="text-center font-sans-medium text-base text-accent-ink">
              Create account
            </Text>
          </Pressable>
        </Link>
      </View>
    </ScreenStub>
  );
}
