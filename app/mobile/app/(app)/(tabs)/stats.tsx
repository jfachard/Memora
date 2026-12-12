import { useFocusEffect } from "expo-router";
import { ChartColumn, Flame, RefreshCw, Trophy } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DailyReviewsBars } from "../../../src/components/stats/daily-reviews-bars";
import { DeckMasteryList } from "../../../src/components/stats/deck-mastery-list";
import { StreakHeatmap } from "../../../src/components/stats/streak-heatmap";
import {
  MemoraLoader,
  StatGridSkeleton,
} from "../../../src/components/ui/memora-loader";
import {
  fetchStatsPage,
  type StatsPageData,
} from "../../../src/lib/stats";
import { colors } from "../../../src/theme/tokens";

export default function StatsScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StatsPageData | null>(null);

  const load = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (mode === "refresh") setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      setData(await fetchStatsPage());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load stats");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load("initial");
    }, [load]),
  );

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerClassName="grow px-5 pb-10 pt-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void load("refresh");
            }}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      >
        <View className="mb-5">
          <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
            Progress
          </Text>
          <View className="mt-1 flex-row items-center gap-2.5">
            <ChartColumn size={28} strokeWidth={1.5} color={colors.ink} />
            <Text className="font-display text-3xl text-ink">Stats</Text>
          </View>
          <Text className="mt-2 font-sans text-base text-muted">
            Streak, rhythm, and mastery across your decks.
          </Text>
        </View>

        {error ? (
          <View className="mb-5 rounded-card border border-danger/20 bg-learning-bg px-4 py-3">
            <Text className="font-sans text-sm text-danger">{error}</Text>
            <Pressable
              onPress={() => {
                void load("initial");
              }}
              className="mt-3 flex-row items-center gap-1.5 self-start rounded-btn bg-chrome px-3 py-2"
            >
              <RefreshCw size={14} strokeWidth={1.75} color={colors.ink} />
              <Text className="font-sans-medium text-sm text-ink">Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {loading && !refreshing ? (
          <View className="gap-5 py-4">
            <MemoraLoader size="md" label="Loading stats…" />
            <StatGridSkeleton count={3} />
          </View>
        ) : null}

        {!error && !loading && data ? (
          <View className="gap-6">
            <View className="flex-row gap-2">
              <View className="flex-1 rounded-card border border-chrome bg-surface px-3 py-3">
                <View className="flex-row items-center gap-1">
                  <Flame size={12} strokeWidth={1.75} color={colors.accent} />
                  <Text className="font-sans-medium text-xs uppercase text-muted">
                    Streak
                  </Text>
                </View>
                <Text className="mt-2 font-display text-2xl text-ink">
                  {data.streak.current_streak}
                  <Text className="font-sans text-sm text-muted">
                    {" "}
                    day{data.streak.current_streak === 1 ? "" : "s"}
                  </Text>
                </Text>
              </View>

              <View className="flex-1 rounded-card border border-chrome bg-surface px-3 py-3">
                <View className="flex-row items-center gap-1">
                  <Trophy size={12} strokeWidth={1.75} color={colors.accent} />
                  <Text className="font-sans-medium text-xs uppercase text-muted">
                    Best
                  </Text>
                </View>
                <Text className="mt-2 font-display text-2xl text-ink">
                  {data.streak.longest_streak}
                  <Text className="font-sans text-sm text-muted">
                    {" "}
                    day{data.streak.longest_streak === 1 ? "" : "s"}
                  </Text>
                </Text>
              </View>

              <View className="flex-1 rounded-card border border-chrome bg-surface px-3 py-3">
                <Text className="font-sans-medium text-xs uppercase text-muted">
                  Reviews
                </Text>
                <Text className="mt-2 font-display text-2xl text-ink">
                  {data.summary.total_cards_reviewed}
                </Text>
              </View>
            </View>

            <View className="gap-2">
              <Text className="font-display text-xl text-ink">
                Activity calendar
              </Text>
              <Text className="font-sans text-sm text-muted">
                Heatmap of recent review days.
              </Text>
              <View className="rounded-card border border-chrome bg-surface px-4 py-4">
                <StreakHeatmap activity={data.streak.activity} />
              </View>
            </View>

            <View className="gap-2">
              <Text className="font-display text-xl text-ink">Review rhythm</Text>
              <Text className="font-sans text-sm text-muted">
                Last 30 days of reviews.
              </Text>
              <View className="rounded-card border border-chrome bg-surface px-4 py-4">
                <DailyReviewsBars history={data.history} />
              </View>
            </View>

            <View className="gap-2">
              <Text className="font-display text-xl text-ink">Mastery by deck</Text>
              <Text className="font-sans text-sm text-muted">
                Mastered / learning / new split.
              </Text>
              <DeckMasteryList decks={data.decks} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
