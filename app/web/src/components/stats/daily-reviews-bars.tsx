"use client";

import { t } from "@/lib/i18n";
import { formatShortDate } from "@/lib/stats";
import type { ReviewHistoryPoint } from "@/lib/types";

type DailyReviewsBarsProps = {
  history: ReviewHistoryPoint[];
};

export function DailyReviewsBars({ history }: DailyReviewsBarsProps) {
  const days = history.slice(-30);
  const max = Math.max(...days.map((d) => d.reviews), 1);

  return (
    <div className="memora-chart-panel">
      <div className="memora-chart-head">
        <p className="memora-kicker">{t("stats.reviewsPerDay")}</p>
        <p className="memora-chart-metric">
          {days.reduce((sum, d) => sum + d.reviews, 0)}
        </p>
      </div>

      <div className="memora-bar-chart" role="img" aria-label={t("stats.dailyReviewsAria")}>
        {days.map((day) => {
          const pct = Math.max((day.reviews / max) * 100, day.reviews > 0 ? 6 : 0);
          return (
            <div key={day.date} className="memora-bar-col" title={`${day.date}: ${day.reviews}`}>
              <div className="memora-bar-track">
                <div className="memora-bar-fill" style={{ height: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="memora-chart-axis">
        <span>{days[0] ? formatShortDate(days[0].date) : ""}</span>
        <span>{days[days.length - 1] ? formatShortDate(days[days.length - 1].date) : ""}</span>
      </div>
    </div>
  );
}
