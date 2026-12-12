import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/providers/auth-provider";
import { colors } from "../../src/theme/tokens";

export default function AppLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect href="/auth/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.paper },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="decks/[id]" />
      <Stack.Screen name="review/[deckId]" />
    </Stack>
  );
}
