import type { ReviewHistoryPoint } from "@memora/shared";
import { Text, View } from "react-native";
import { formatShortDate } from "../../lib/stats";
import { colors } from "../../theme/tokens";

type DailyReviewsBarsProps = {
  history: ReviewHistoryPoint[];
};

export function DailyReviewsBars({ history }: DailyReviewsBarsProps) {
  const days = history.slice(-30);
  const max = Math.max(...days.map((d) => d.reviews), 1);
  const total = days.reduce((sum, d) => sum + d.reviews, 0);

  return (
    <View className="gap-3">
      <View className="flex-row items-end justify-between">
        <Text className="font-sans-medium text-xs uppercase tracking-wide text-muted">
          Reviews / day
        </Text>
        <Text className="font-display text-2xl text-ink">{total}</Text>
      </View>

      <View className="h-28 flex-row items-end gap-0.5">
        {days.map((day) => {
          const pct = Math.max(
            (day.reviews / max) * 100,
            day.reviews > 0 ? 8 : 0,
          );
          return (
            <View key={day.date} className="flex-1 items-center justify-end">
              <View
                className="w-full rounded-t-sm"
                style={{
                  height: `${pct}%`,
                  backgroundColor:
                    day.reviews > 0 ? colors.accent : colors.chrome,
                  minHeight: day.reviews > 0 ? 4 : 2,
                }}
              />
            </View>
          );
        })}
      </View>

      <View className="flex-row justify-between">
        <Text className="font-sans text-xs text-muted">
          {days[0] ? formatShortDate(days[0].date) : ""}
        </Text>
        <Text className="font-sans text-xs text-muted">
          {days[days.length - 1]
            ? formatShortDate(days[days.length - 1].date)
            : ""}
        </Text>
      </View>
    </View>
  );
}
