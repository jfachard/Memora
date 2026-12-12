import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/providers/auth-provider";
import { colors } from "../../src/theme/tokens";

export default function AuthLayout() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Redirect href="/" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.paper },
      }}
    />
  );
}
