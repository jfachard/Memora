import type { ReviewCard } from "@memora/shared";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { colors } from "../../theme/tokens";
import { CardContentPreview } from "../card/card-content-preview";

type FlashcardProps = {
  card: ReviewCard;
  flipped: boolean;
  onFlip: () => void;
};

function CardFace({
  kicker,
  text,
  imageUrl,
  emptyLabel,
  hint,
}: {
  kicker: string;
  text: string;
  imageUrl?: string | null;
  emptyLabel: string;
  hint?: string;
}) {
  return (
    <View className="flex-1 justify-between p-5">
      <Text className="font-sans-medium text-xs uppercase tracking-wide text-accent">
        {kicker}
      </Text>
      <View className="flex-1 justify-center py-3">
        <CardContentPreview
          text={text}
          imageUrl={imageUrl}
          emptyLabel={emptyLabel}
        />
      </View>
      {hint ? (
        <Text className="text-center font-sans text-sm text-muted">{hint}</Text>
      ) : (
        <View className="h-5" />
      )}
    </View>
  );
}

export function Flashcard({ card, flipped, onFlip }: FlashcardProps) {
  const progress = useSharedValue(flipped ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(flipped ? 1 : 0, {
      duration: 420,
      easing: Easing.bezier(0.2, 0.7, 0.2, 1),
    });
  }, [flipped, progress]);

  // Opacity/scale flip — rotateY blanks nested WebViews on iOS.
  // Keep a tiny opacity so WKWebView still paints/measures while hidden.
  const frontStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 0.5, 1], [1, 0.01, 0.01]);
    const scale = interpolate(progress.value, [0, 0.5, 1], [1, 0.96, 0.96]);
    return {
      opacity,
      transform: [{ scale }],
      zIndex: progress.value > 0.5 ? 0 : 1,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 0.5, 1], [0.01, 0.01, 1]);
    const scale = interpolate(progress.value, [0, 0.5, 1], [0.96, 0.96, 1]);
    return {
      opacity,
      transform: [{ scale }],
      zIndex: progress.value > 0.5 ? 1 : 0,
    };
  });

  const swipe = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .onEnd((event) => {
      if (
        Math.abs(event.translationX) > 56 ||
        Math.abs(event.velocityX) > 600
      ) {
        runOnJS(onFlip)();
      }
    });

  return (
    <GestureDetector gesture={swipe}>
      <Pressable onPress={onFlip} accessibilityRole="button">
        <View
          className="min-h-[340px] overflow-hidden rounded-sheet border border-chrome bg-surface"
          style={{
            shadowColor: colors.ink,
            shadowOpacity: 0.08,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 3,
          }}
        >
          <Animated.View
            pointerEvents={flipped ? "none" : "auto"}
            style={[
              {
                position: "absolute",
                inset: 0,
              },
              frontStyle,
            ]}
          >
            <CardFace
              kicker="Front"
              text={card.front_text}
              imageUrl={card.front_image_url}
              emptyLabel="Empty front"
              hint="Tap or swipe to flip"
            />
          </Animated.View>

          <Animated.View
            pointerEvents={flipped ? "auto" : "none"}
            style={[
              {
                position: "absolute",
                inset: 0,
                backgroundColor: colors.paper,
              },
              backStyle,
            ]}
          >
            <CardFace
              kicker="Back"
              text={card.back_text}
              imageUrl={card.back_image_url}
              emptyLabel="Empty back"
            />
          </Animated.View>
        </View>
      </Pressable>
    </GestureDetector>
  );
}
