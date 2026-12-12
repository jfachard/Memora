import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors, radii } from "../../theme/tokens";

type LoaderSize = "sm" | "md" | "lg";

const SIZES: Record<LoaderSize, { width: number; height: number }> = {
  sm: { width: 34, height: 42 },
  md: { width: 44, height: 54 },
  lg: { width: 58, height: 72 },
};

type MemoraLoaderProps = {
  label?: string;
  size?: LoaderSize;
};

export function MemoraLoader({
  label = "Loading…",
  size = "md",
}: MemoraLoaderProps) {
  const progress = useSharedValue(0);
  const dims = SIZES[size];

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: 1400,
        easing: Easing.bezier(0.2, 0.7, 0.2, 1),
      }),
      -1,
      false,
    );
  }, [progress]);

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(progress.value, [0, 0.45, 0.55, 1], [0, 180, 180, 360]);
    return {
      transform: [{ perspective: 600 }, { rotateY: `${rotateY}deg` }],
    };
  });

  return (
    <View className="items-center gap-3" accessibilityRole="progressbar">
      <View style={{ width: dims.width, height: dims.height }}>
        <View
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 10,
            backgroundColor: colors.accentSoft,
            borderWidth: 1,
            borderColor: "rgba(79, 122, 102, 0.25)",
            transform: [{ rotate: "-8deg" }, { translateY: 4 }],
          }}
        />
        <Animated.View
          style={[
            {
              position: "absolute",
              inset: 0,
              borderRadius: 10,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: "rgba(33, 30, 25, 0.08)",
              borderLeftWidth: 3,
              borderLeftColor: colors.accent,
              backfaceVisibility: "hidden",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
            },
            frontStyle,
          ]}
        >
          <View
            style={{
              width: "64%",
              height: 3,
              borderRadius: 999,
              backgroundColor: "#e4e0d7",
            }}
          />
          <View
            style={{
              width: "64%",
              height: 3,
              borderRadius: 999,
              backgroundColor: "#e4e0d7",
            }}
          />
          <View
            style={{
              width: "64%",
              height: 3,
              borderRadius: 999,
              backgroundColor: colors.accentSoft,
            }}
          />
        </Animated.View>
      </View>
      {label ? (
        <Text className="font-sans-semibold text-sm text-muted">{label}</Text>
      ) : null}
    </View>
  );
}

export function PageLoading({ label = "Loading…" }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-paper px-6 py-10">
      <MemoraLoader size="lg" label={label} />
    </View>
  );
}

function SkeletonPulse({
  width,
  height,
  radius = 8,
  className = "",
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  className?: string;
}) {
  return (
    <View
      className={className}
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: colors.chrome,
        opacity: 0.9,
      }}
    />
  );
}

export function StatGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View className="flex-row gap-2">
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          className="flex-1 rounded-card border border-chrome bg-surface px-3 py-3"
        >
          <SkeletonPulse width={56} height={10} />
          <SkeletonPulse width={40} height={24} className="mt-3" />
        </View>
      ))}
    </View>
  );
}

export function DeckRowSkeleton() {
  return (
    <View className="rounded-card border border-chrome bg-surface px-4 py-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-2">
          <SkeletonPulse width="55%" height={18} />
          <SkeletonPulse width="40%" height={11} />
        </View>
        <SkeletonPulse width={58} height={22} radius={radii.btn} />
      </View>
      <SkeletonPulse width="100%" height={5} radius={3} className="mt-3" />
      <SkeletonPulse
        width={108}
        height={36}
        radius={radii.btn}
        className="mt-4"
      />
    </View>
  );
}

export function ListLoadingSkeleton({
  variant = "deck",
  count = 3,
  label,
}: {
  variant?: "deck";
  count?: number;
  label: string;
}) {
  return (
    <View className="gap-3" accessibilityLabel={label}>
      <MemoraLoader size="sm" label={label} />
      {Array.from({ length: count }, (_, index) => (
        <DeckRowSkeleton key={`${variant}-${index}`} />
      ))}
    </View>
  );
}
