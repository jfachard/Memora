import type { GradeValue, ReviewCard } from "@memora/shared";
import { Link } from "expo-router";
import { ArrowLeft, RefreshCw } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchDueCards, gradeCard } from "../../lib/review";
import { colors } from "../../theme/tokens";
import { MemoraLoader } from "../ui/memora-loader";
import { Flashcard } from "./flashcard";
import { GradeButtons } from "./grade-buttons";
import { SessionComplete } from "./session-complete";
import { SessionProgress } from "./session-progress";

type ReviewSessionProps = {
  deckId?: string | null;
};

export function ReviewSession({ deckId }: ReviewSessionProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<ReviewCard[]>([]);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [grading, setGrading] = useState(false);
  const [complete, setComplete] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setFlipped(false);
    setComplete(false);
    setGrading(false);

    try {
      const cards = await fetchDueCards(deckId);
      setQueue(cards);
      setTotal(cards.length);
      setComplete(cards.length === 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load review");
    } finally {
      setLoading(false);
    }
  }, [deckId]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = queue[0] ?? null;

  const flip = useCallback(() => {
    if (!current || grading || complete) return;
    setFlipped((prev) => !prev);
  }, [current, grading, complete]);

  const onGrade = useCallback(
    async (grade: GradeValue) => {
      if (!current || !flipped || grading) return;

      setGrading(true);
      setError(null);

      try {
        await gradeCard(current._id, grade);
        setFlipped(false);

        if (grade === 0) {
          setQueue((prev) => [...prev.slice(1), current]);
          return;
        }

        setQueue((prev) => {
          const next = prev.slice(1);
          if (next.length === 0) setComplete(true);
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't grade card");
      } finally {
        setGrading(false);
      }
    },
    [current, flipped, grading],
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-paper">
        <View className="flex-1 items-center justify-center">
          <MemoraLoader size="lg" label="Preparing session…" />
        </View>
      </SafeAreaView>
    );
  }

  if (error && !current && !complete) {
    return (
      <SafeAreaView className="flex-1 bg-paper">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center font-sans text-sm text-danger">
            {error}
          </Text>
          <Pressable
            onPress={() => {
              void load();
            }}
            className="mt-4 flex-row items-center gap-1.5 rounded-btn bg-chrome px-4 py-3"
          >
            <RefreshCw size={16} strokeWidth={1.75} color={colors.ink} />
            <Text className="font-sans-medium text-sm text-ink">Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (complete || !current) {
    return (
      <SafeAreaView className="flex-1 bg-paper">
        <SessionComplete
          totalGraded={total}
          deckId={deckId}
          onRestart={() => {
            void load();
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={["top", "left", "right"]}>
      <View className="flex-1 px-5 pb-6 pt-3">
        <View className="mb-4 flex-row items-center justify-between gap-3">
          <Link href={deckId ? `/decks/${deckId}` : "/"} asChild>
            <Pressable className="flex-row items-center gap-1.5">
              <ArrowLeft size={16} strokeWidth={1.75} color={colors.accent} />
              <Text className="font-sans-medium text-sm text-accent">
                {deckId ? "Deck" : "Dashboard"}
              </Text>
            </Pressable>
          </Link>
        </View>

        <SessionProgress total={total} remaining={queue.length} />

        {error ? (
          <Text className="mt-3 font-sans text-sm text-danger">{error}</Text>
        ) : null}

        <View className="mt-5 flex-1 justify-center">
          <Flashcard card={current} flipped={flipped} onFlip={flip} />
        </View>

        <View className="mt-5 min-h-[120px]">
          {flipped ? (
            <GradeButtons
              card={current}
              disabled={grading}
              onGrade={(grade) => {
                void onGrade(grade);
              }}
            />
          ) : (
            <Text className="text-center font-sans text-base text-muted">
              Flip the card to grade it
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}
