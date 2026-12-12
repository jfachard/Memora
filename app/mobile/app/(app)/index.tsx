import { API_PATHS } from "@memora/shared";
import { Pressable, Text } from "react-native";
import { ScreenStub } from "../../src/components/screen-stub";
import { apiFetch } from "../../src/lib/api";
import { useAuth } from "../../src/providers/auth-provider";

export default function DashboardScreen() {
  const { clearTokens } = useAuth();

  return (
    <ScreenStub
      title="Dashboard"
      subtitle="Stub — full screen lands in #15"
      links={[
        { href: "/decks/demo", label: "Open deck demo →" },
        { href: "/review/demo", label: "Start review demo →" },
        { href: "/stats", label: "Stats →" },
      ]}
    >
      <Pressable
        onPress={() => {
          void (async () => {
            try {
              await apiFetch(API_PATHS.auth.logout, { method: "POST" });
            } catch {
              // still clear local session
            }
            await clearTokens();
          })();
        }}
        className="mt-10 self-start rounded-btn bg-chrome px-4 py-3"
      >
        <Text className="font-sans-medium text-sm text-ink">Sign out</Text>
      </Pressable>
    </ScreenStub>
  );
}
