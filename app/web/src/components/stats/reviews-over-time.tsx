"use client";

import { t } from "@/lib/i18n";
import { cumulativeReviews, formatShortDate } from "@/lib/stats";
import type { ReviewHistoryPoint } from "@/lib/types";

type ReviewsOverTimeProps = {
  history: ReviewHistoryPoint[];
};

export function ReviewsOverTime({ history }: ReviewsOverTimeProps) {
  const series = cumulativeReviews(history);
  const width = 640;
  const height = 180;
  const padX = 12;
  const padY = 16;
  const max = Math.max(...series.map((p) => p.total), 1);

  const coords = series.map((point, index) => {
    const x =
      padX + (index / Math.max(series.length - 1, 1)) * (width - padX * 2);
    const y = height - padY - (point.total / max) * (height - padY * 2);
    return { x, y };
  });

  const points = coords.map(({ x, y }) => `${x},${y}`).join(" ");
  const last = series[series.length - 1];
  const lastCoord = coords[coords.length - 1];

  return (
    <div className="memora-chart-panel">
      <div className="memora-chart-head">
        <p className="memora-kicker">{t("stats.cumulative90")}</p>
        <p className="memora-chart-metric">{last?.total ?? 0}</p>
      </div>
      <svg
        className="memora-chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={t("stats.cumulativeAria")}
      >
        <polyline
          fill="none"
          stroke="var(--memora-accent)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
        />
        {lastCoord ? (
          <circle
            cx={lastCoord.x}
            cy={lastCoord.y}
            r="4"
            fill="var(--memora-accent)"
          />
        ) : null}
      </svg>
      <div className="memora-chart-axis">
        <span>{series[0] ? formatShortDate(series[0].date) : ""}</span>
        <span>{last ? formatShortDate(last.date) : ""}</span>
      </div>
    </div>
  );
}
