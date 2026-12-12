import { Link } from "expo-router";
import { ArrowLeft, LayoutDashboard, RotateCcw } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../theme/tokens";

type SessionCompleteProps = {
  totalGraded: number;
  deckId?: string | null;
  onRestart?: () => void;
};

export function SessionComplete({
  totalGraded,
  deckId,
  onRestart,
}: SessionCompleteProps) {
  return (
    <View className="flex-1 items-center justify-center px-6 py-10">
      <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
        Session complete
      </Text>
      <Text className="mt-2 text-center font-display text-3xl text-ink">
        Nice work
      </Text>
      <Text className="mt-2 text-center font-sans text-base text-muted">
        {totalGraded > 0
          ? `${totalGraded} card${totalGraded === 1 ? "" : "s"} reviewed`
          : "Nothing due in this deck right now"}
      </Text>

      <View className="mt-8 w-full gap-3">
        {deckId ? (
          <Link href={`/decks/${deckId}`} asChild>
            <Pressable className="flex-row items-center justify-center gap-2 rounded-btn bg-chrome px-4 py-3.5">
              <ArrowLeft size={16} strokeWidth={1.75} color={colors.ink} />
              <Text className="font-sans-semibold text-base text-ink">
                Back to deck
              </Text>
            </Pressable>
          </Link>
        ) : null}

        <Link href="/" asChild>
          <Pressable className="flex-row items-center justify-center gap-2 rounded-btn-lg bg-accent px-4 py-3.5">
            <LayoutDashboard
              size={16}
              strokeWidth={1.75}
              color={colors.surface}
            />
            <Text className="font-sans-semibold text-base text-surface">
              Dashboard
            </Text>
          </Pressable>
        </Link>

        {onRestart ? (
          <Pressable
            onPress={onRestart}
            className="flex-row items-center justify-center gap-2 rounded-btn bg-chrome px-4 py-3.5"
          >
            <RotateCcw size={16} strokeWidth={1.75} color={colors.ink} />
            <Text className="font-sans-semibold text-base text-ink">
              Review again
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
