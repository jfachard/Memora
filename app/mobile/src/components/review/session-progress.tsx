import { Text, View } from "react-native";
import { colors } from "../../theme/tokens";

type SessionProgressProps = {
  total: number;
  remaining: number;
};

export function SessionProgress({ total, remaining }: SessionProgressProps) {
  const done = Math.max(0, total - remaining);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
          Session
        </Text>
        <Text className="font-sans text-sm text-muted">
          {remaining} left · {done}/{total}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-chrome">
        <View
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: colors.accent }}
        />
      </View>
    </View>
  );
}
