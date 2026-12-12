import type { StreakDay } from "@memora/shared";
import { ScrollView, Text, View } from "react-native";
import { heatLevel } from "../../lib/stats";
import { colors } from "../../theme/tokens";

type StreakHeatmapProps = {
  activity: StreakDay[];
};

const CELL = 12;
const GAP = 3;

export function StreakHeatmap({ activity }: StreakHeatmapProps) {
  const first = activity[0] ? new Date(`${activity[0].date}T12:00:00Z`) : null;
  const pad = first ? (first.getUTCDay() + 6) % 7 : 0;
  const cells: (StreakDay | null)[] = [
    ...Array.from({ length: pad }, () => null),
    ...activity,
  ];
  const weeks = Math.ceil(cells.length / 7);

  return (
    <View className="gap-3">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: GAP }}>
          {Array.from({ length: weeks }, (_, week) => (
            <View key={week} style={{ gap: GAP }}>
              {Array.from({ length: 7 }, (_, day) => {
                const cell = cells[week * 7 + day];
                if (!cell) {
                  return (
                    <View
                      key={`pad-${week}-${day}`}
                      style={{ width: CELL, height: CELL }}
                    />
                  );
                }
                const level = heatLevel(cell.cards_reviewed);
                return (
                  <View
                    key={cell.date}
                    style={{
                      width: CELL,
                      height: CELL,
                      borderRadius: 2,
                      backgroundColor: colors.heat[level],
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="flex-row items-center gap-1.5">
        <Text className="font-sans text-xs text-muted">Less</Text>
        {[0, 1, 2, 3, 4].map((level) => (
          <View
            key={level}
            style={{
              width: CELL,
              height: CELL,
              borderRadius: 2,
              backgroundColor: colors.heat[level as 0 | 1 | 2 | 3 | 4],
            }}
          />
        ))}
        <Text className="font-sans text-xs text-muted">More</Text>
      </View>
    </View>
  );
}
