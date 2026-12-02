"use client";

import { tm, t } from "@/lib/i18n";
import { heatLevel } from "@/lib/stats";
import type { StreakDay } from "@/lib/types";

type StreakHeatmapProps = {
  activity: StreakDay[];
};

const MONTHS = tm("stats").months;

export function StreakHeatmap({ activity }: StreakHeatmapProps) {
  // Pad so first column starts on Monday (ISO: Mon=0 … Sun=6)
  const first = activity[0] ? new Date(`${activity[0].date}T12:00:00Z`) : null;
  const pad = first ? (first.getUTCDay() + 6) % 7 : 0;
  const cells: (StreakDay | null)[] = [
    ...Array.from({ length: pad }, () => null),
    ...activity,
  ];

  const weeks = Math.ceil(cells.length / 7);
  const monthLabels = buildMonthLabels(cells, weeks);
  const weekColumns = `repeat(${weeks}, var(--memora-heat-col))`;

  return (
    <div className="memora-heatmap">
      <div className="memora-heatmap-scroll">
        <div className="memora-heatmap-board">
          <div
            className="memora-heatmap-months"
            style={{ gridTemplateColumns: weekColumns }}
            aria-hidden
          >
            {Array.from({ length: weeks }, (_, week) => (
              <span key={`m-${week}`} className="memora-heatmap-month">
                {monthLabels[week] ?? ""}
              </span>
            ))}
          </div>

          <div
            className="memora-heatmap-grid"
            style={{
              gridTemplateColumns: weekColumns,
              gridTemplateRows: "repeat(7, var(--memora-heat-row))",
            }}
          >
            {Array.from({ length: weeks * 7 }, (_, index) => {
              const day = cells[index];
              if (!day) {
                return <span key={`pad-${index}`} className="memora-heat-cell is-empty" />;
              }
              const level = heatLevel(day.cards_reviewed);
              const dateLabel = formatEnDate(day.date);
              return (
                <span
                  key={day.date}
                  className={`memora-heat-cell memora-heat-${level}`}
                  title={t(
                    day.cards_reviewed === 1
                      ? "stats.reviewsTooltip"
                      : "stats.reviewsTooltipPlural",
                    { date: dateLabel, count: day.cards_reviewed },
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="memora-heatmap-footer">
        <div className="memora-heatmap-legend">
          <span>{t("stats.less")}</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className={`memora-heat-cell memora-heat-${level}`} />
          ))}
          <span>{t("stats.more")}</span>
        </div>
      </div>
    </div>
  );
}

function buildMonthLabels(cells: (StreakDay | null)[], weeks: number) {
  const labels: Record<number, string> = {};
  let lastMonth = -1;
  let lastYear = -1;

  for (let week = 0; week < weeks; week += 1) {
    for (let day = 0; day < 7; day += 1) {
      const cell = cells[week * 7 + day];
      if (!cell) continue;

      const date = new Date(`${cell.date}T12:00:00Z`);
      const month = date.getUTCMonth();
      const year = date.getUTCFullYear();

      if (month !== lastMonth || year !== lastYear) {
        labels[week] = MONTHS[month] ?? "";
        lastMonth = month;
        lastYear = year;
      }
      break;
    }
  }

  return labels;
}

function formatEnDate(iso: string) {
  const date = new Date(`${iso}T12:00:00Z`);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
