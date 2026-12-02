"use client";

import { t } from "@/lib/i18n";
import { GRADE_OPTIONS, previewIntervalLabel } from "@/lib/review";
import type { GradeValue, ReviewCard } from "@/lib/types";

type GradeButtonsProps = {
  card: ReviewCard;
  disabled?: boolean;
  onGrade: (grade: GradeValue) => void;
};

export function GradeButtons({ card, disabled, onGrade }: GradeButtonsProps) {
  const ease = card.review_state?.ease_factor ?? 2.5;
  const interval = card.review_state?.interval ?? 0;

  return (
    <div className="memora-grade-row" role="group" aria-label={t("review.gradeCard")}>
      {GRADE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`memora-grade-btn ${option.className}`}
          disabled={disabled}
          onClick={() => onGrade(option.value)}
        >
          <span>
            {option.label}
            <span className="memora-grade-shortcut"> {option.shortcut}</span>
          </span>
          <span className="memora-grade-interval">
            {previewIntervalLabel(option.value, ease, interval)}
          </span>
        </button>
      ))}
    </div>
  );
}
