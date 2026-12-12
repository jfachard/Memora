import type { DashboardDeck } from "@memora/shared";
import { Link } from "expo-router";
import { ArrowRight, Clock3, Play } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../theme/tokens";

type DeckRowProps = {
  deck: DashboardDeck;
};

export function DeckRow({ deck }: DeckRowProps) {
  const due = deck.due_count > 0 && !deck.is_archived;

  return (
    <View className="rounded-card border border-chrome bg-surface px-4 py-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-display text-xl text-ink" numberOfLines={2}>
            {deck.title}
          </Text>
          <Text className="font-sans text-sm text-muted">
            {deck.total > 0
              ? `${deck.mastered}/${deck.total} mastered`
              : "No cards yet"}
          </Text>
        </View>

        {due ? (
          <View className="flex-row items-center gap-1 rounded-pill bg-accent-soft px-2.5 py-1">
            <Clock3 size={12} strokeWidth={1.75} color={colors.accentInk} />
            <Text className="font-sans-medium text-xs text-accent-ink">
              {deck.due_count} due
            </Text>
          </View>
        ) : null}
      </View>

      <View className="mt-3 flex-row items-center gap-2">
        <View className="h-2 flex-1 overflow-hidden rounded-full bg-chrome">
          <View
            className={`h-full rounded-full ${
              deck.mastery_pct === 0 ? "bg-chrome" : "bg-accent"
            }`}
            style={{ width: `${Math.min(100, Math.max(0, deck.mastery_pct))}%` }}
          />
        </View>
        <Text className="w-10 text-right font-sans text-xs text-muted">
          {deck.mastery_pct}%
        </Text>
      </View>

      <View className="mt-4 flex-row gap-2">
        {due ? (
          <Link href={`/review/${deck._id}`} asChild>
            <Pressable className="flex-1 flex-row items-center justify-center gap-1.5 rounded-btn bg-accent px-4 py-2.5">
              <Play size={16} strokeWidth={1.75} color={colors.surface} />
              <Text className="font-sans-semibold text-sm text-surface">
                Review
              </Text>
            </Pressable>
          </Link>
        ) : null}
        <Link href={`/decks/${deck._id}`} asChild>
          <Pressable
            className={`flex-row items-center justify-center gap-1.5 rounded-btn bg-chrome px-4 py-2.5 ${
              due ? "" : "flex-1"
            }`}
          >
            <Text className="font-sans-medium text-sm text-ink">Open</Text>
            <ArrowRight size={16} strokeWidth={1.75} color={colors.ink} />
          </Pressable>
        </Link>
      </View>
    </View>
  );
}
