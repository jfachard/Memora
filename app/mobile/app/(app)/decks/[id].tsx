import { Link, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Layers,
  Play,
  RefreshCw,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CardContentPreview } from "../../../src/components/card/card-content-preview";
import {
  ListLoadingSkeleton,
  PageLoading,
} from "../../../src/components/ui/memora-loader";
import {
  fetchDeckDetail,
  type DeckDetailData,
} from "../../../src/lib/deck-detail";
import { colors } from "../../../src/theme/tokens";

export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DeckDetailData | null>(null);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!id) return;
      if (mode === "refresh") setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        setData(await fetchDeckDetail(id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load deck");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id],
  );

  useFocusEffect(
    useCallback(() => {
      void load("initial");
    }, [load]),
  );

  if (loading && !data) {
    return (
      <SafeAreaView className="flex-1 bg-paper">
        <PageLoading label="Opening deck…" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={["top", "left", "right"]}>
      <FlatList
        data={data?.cards ?? []}
        keyExtractor={(item) => item._id}
        contentContainerClassName="grow px-5 pb-10 pt-3"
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
            <Link href="/" asChild>
              <Pressable className="flex-row items-center gap-1.5 self-start">
                <ArrowLeft size={16} strokeWidth={1.75} color={colors.accent} />
                <Text className="font-sans-medium text-sm text-accent">
                  Dashboard
                </Text>
              </Pressable>
            </Link>

            <View>
              <View className="flex-row items-center gap-2">
                <Layers size={22} strokeWidth={1.5} color={colors.ink} />
                <Text className="flex-1 font-display text-3xl text-ink">
                  {data?.deck.title ?? "Deck"}
                </Text>
              </View>
              {data ? (
                <Text className="mt-2 font-sans text-base text-muted">
                  {data.stats.mastered} mastered · {data.stats.learning}{" "}
                  learning · {data.stats.new} new
                </Text>
              ) : null}
            </View>

            {id ? (
              <Link href={`/review/${id}`} asChild>
                <Pressable className="flex-row items-center justify-center gap-2 rounded-btn-lg bg-accent px-4 py-3.5">
                  <Play size={16} strokeWidth={1.75} color={colors.surface} />
                  <Text className="font-sans-semibold text-base text-surface">
                    Start review
                  </Text>
                </Pressable>
              </Link>
            ) : null}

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

            <Text className="font-display text-xl text-ink">Cards</Text>

            {loading && !refreshing ? (
              <ListLoadingSkeleton count={3} label="Loading cards…" />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loading && !error ? (
            <View className="rounded-card border border-chrome bg-surface px-4 py-8">
              <Text className="text-center font-sans text-base text-muted">
                No cards in this deck yet.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => {
          if (loading) return null;
          return (
            <View className="mb-3 rounded-card border border-chrome bg-surface px-4 py-4">
              <Text className="mb-2 font-sans text-xs uppercase text-muted">
                Front
              </Text>
              <CardContentPreview
                text={item.front_text}
                imageUrl={item.front_image_url}
                emptyLabel="Untitled card"
                compact
              />
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
