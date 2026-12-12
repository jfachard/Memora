import type { DeckStat } from "@memora/shared";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../theme/tokens";

type DeckMasteryListProps = {
  decks: DeckStat[];
};

export function DeckMasteryList({ decks }: DeckMasteryListProps) {
  if (decks.length === 0) {
    return (
      <View className="rounded-card border border-chrome bg-surface px-4 py-6">
        <Text className="text-center font-sans text-base text-muted">
          No active decks yet.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-3">
      {decks.map((deck) => {
        const total = Math.max(deck.total, 1);
        const masteredPct = (deck.mastered / total) * 100;
        const learningPct = (deck.learning / total) * 100;
        const newPct = (deck.new / total) * 100;

        return (
          <View
            key={deck.deck_id}
            className="rounded-card border border-chrome bg-surface px-4 py-4"
          >
            <View className="mb-3 flex-row items-start justify-between gap-2">
              <Link href={`/decks/${deck.deck_id}`} asChild>
                <Pressable className="min-w-0 flex-1">
                  <Text
                    className="font-display text-lg text-ink"
                    numberOfLines={2}
                  >
                    {deck.title}
                  </Text>
                </Pressable>
              </Link>
              <Text className="font-sans text-sm text-muted">
                {deck.total} card{deck.total === 1 ? "" : "s"}
              </Text>
            </View>

            <View className="h-2 flex-row overflow-hidden rounded-full bg-chrome">
              <View
                style={{
                  width: `${masteredPct}%`,
                  backgroundColor: colors.mastery,
                }}
              />
              <View
                style={{
                  width: `${learningPct}%`,
                  backgroundColor: colors.learning,
                }}
              />
              <View
                style={{
                  width: `${newPct}%`,
                  backgroundColor: colors.newSeg,
                }}
              />
            </View>

            <View className="mt-3 flex-row flex-wrap gap-2">
              <View className="rounded-pill bg-accent-soft px-2.5 py-1">
                <Text className="font-sans-medium text-xs text-accent-ink">
                  {deck.mastered} mastered
                </Text>
              </View>
              <View className="rounded-pill bg-learning-bg px-2.5 py-1">
                <Text className="font-sans-medium text-xs text-warn">
                  {deck.learning} learning
                </Text>
              </View>
              <View className="rounded-pill bg-new-bg px-2.5 py-1">
                <Text className="font-sans-medium text-xs text-muted">
                  {deck.new} new
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
