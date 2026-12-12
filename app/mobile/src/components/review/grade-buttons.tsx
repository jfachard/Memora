import type { GradeValue, ReviewCard } from "@memora/shared";
import { Pressable, Text, View } from "react-native";
import { GRADE_OPTIONS, previewIntervalLabel } from "../../lib/review";

type GradeButtonsProps = {
  card: ReviewCard;
  disabled?: boolean;
  onGrade: (grade: GradeValue) => void;
};

export function GradeButtons({ card, disabled, onGrade }: GradeButtonsProps) {
  const ease = card.review_state?.ease_factor ?? 2.5;
  const interval = card.review_state?.interval ?? 0;

  return (
    <View className="flex-row flex-wrap gap-2">
      {GRADE_OPTIONS.map((option) => (
        <Pressable
          key={option.value}
          disabled={disabled}
          onPress={() => onGrade(option.value)}
          className={`min-w-[46%] flex-1 items-center rounded-btn-lg px-3 py-3 ${
            disabled ? "opacity-60" : ""
          }`}
          style={{ backgroundColor: option.bg }}
        >
          <Text
            className="font-sans-semibold text-sm"
            style={{ color: option.color }}
          >
            {option.label}
          </Text>
          <Text
            className="mt-0.5 font-sans text-xs"
            style={{ color: option.color, opacity: 0.75 }}
          >
            {previewIntervalLabel(option.value, ease, interval)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
