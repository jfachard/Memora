import { t } from "@/lib/i18n";

type SessionProgressProps = {
  total: number;
  remaining: number;
};

export function SessionProgress({ total, remaining }: SessionProgressProps) {
  const done = Math.max(0, total - remaining);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="memora-session-progress">
      <div className="memora-session-progress-meta">
        <span className="memora-kicker">{t("review.session")}</span>
        <span className="memora-text-muted">
          {t("review.leftMeta", { remaining, done, total })}
        </span>
      </div>
      <div
        className="memora-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={t("review.sessionProgress")}
      >
        <div className="memora-progress-bar" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
