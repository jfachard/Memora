import type { DashboardDeck } from "@memora/shared";
import { useFocusEffect } from "expo-router";
import { Flame, Layers, Library, RefreshCw } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DeckRow } from "../../../src/components/dashboard/deck-row";
import { ListLoadingSkeleton } from "../../../src/components/ui/memora-loader";
import { fetchDashboardData } from "../../../src/lib/dashboard";
import { colors } from "../../../src/theme/tokens";

export default function DashboardScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decks, setDecks] = useState<DashboardDeck[]>([]);
  const [streak, setStreak] = useState(0);
  const [totalDue, setTotalDue] = useState(0);

  const load = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (mode === "refresh") setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const data = await fetchDashboardData(false);
      setDecks(data.decks.filter((d) => !d.is_archived));
      setStreak(data.summary.current_streak);
      setTotalDue(data.totalDue);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load dashboard");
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
      <FlatList
        data={decks}
        keyExtractor={(item) => item._id}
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
        ListHeaderComponent={
          <View className="mb-5 gap-4">
            <View>
              <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
                Today
              </Text>
              <Text className="mt-1 font-display text-3xl text-ink">
                Dashboard
              </Text>
              <View className="mt-1.5 flex-row items-center gap-1.5">
                <Layers size={14} strokeWidth={1.75} color={colors.muted} />
                <Text className="font-sans text-base text-muted">
                  {totalDue > 0
                    ? `${totalDue} card${totalDue === 1 ? "" : "s"} due`
                    : "Nothing due right now"}
                </Text>
              </View>
            </View>

            <View className="rounded-card border border-accent/20 bg-accent-soft px-4 py-4">
              <View className="flex-row items-center gap-1.5">
                <Flame size={14} strokeWidth={1.75} color={colors.accentInk} />
                <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent-ink">
                  Streak
                </Text>
              </View>
              <View className="mt-1 flex-row items-end gap-2">
                <Text className="font-display text-4xl text-accent-ink">
                  {streak}
                </Text>
                <View className="mb-1.5 flex-row items-center gap-1 rounded-pill bg-surface/80 px-2.5 py-1">
                  <Flame size={14} strokeWidth={1.75} color={colors.accent} />
                  <Text className="font-sans-medium text-sm text-accent-ink">
                    {streak} day{streak === 1 ? "" : "s"}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <Library size={18} strokeWidth={1.75} color={colors.ink} />
              <Text className="font-display text-xl text-ink">Your decks</Text>
            </View>

            {error ? (
              <View className="rounded-card border border-danger/20 bg-learning-bg px-4 py-3">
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
              <ListLoadingSkeleton
                count={3}
                label="Loading decks…"
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View className="items-center rounded-card border border-chrome bg-surface px-4 py-8">
              <Library size={28} strokeWidth={1.5} color={colors.muted} />
              <Text className="mt-3 text-center font-sans text-base text-muted">
                No decks yet — create one on the web for now.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) =>
          loading ? null : (
            <View className="mb-3">
              <DeckRow deck={item} />
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
