import { t } from "@/lib/i18n";

type MemoraLoaderProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
};

export function MemoraLoader({
  label = t("common.loading"),
  size = "md",
}: MemoraLoaderProps) {
  return (
    <div className={`memora-loader memora-loader-${size}`} role="status" aria-live="polite">
      <div className="memora-loader-mark" aria-hidden>
        <span className="memora-loader-card memora-loader-card-back" />
        <span className="memora-loader-card memora-loader-card-front" />
      </div>
      {label ? <p className="memora-loader-label">{label}</p> : null}
    </div>
  );
}

export function SkeletonPulse({ className = "" }: { className?: string }) {
  return <span className={`memora-skeleton ${className}`.trim()} aria-hidden />;
}

export function StatCardSkeleton() {
  return (
    <article className="memora-surface memora-stat-card">
      <SkeletonPulse className="memora-skeleton-line memora-skeleton-line-sm" />
      <SkeletonPulse className="memora-skeleton-line memora-skeleton-value" />
    </article>
  );
}

export function StatGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </>
  );
}

export function DeckRowSkeleton() {
  return (
    <article className="memora-deck-row memora-skeleton-row" aria-hidden>
      <div className="memora-deck-row-main">
        <div className="memora-deck-row-top">
          <SkeletonPulse className="memora-skeleton-line memora-skeleton-title" />
          <SkeletonPulse className="memora-skeleton-pill" />
        </div>
        <SkeletonPulse className="memora-skeleton-line memora-skeleton-meta" />
        <div className="memora-deck-mastery">
          <SkeletonPulse className="memora-skeleton-bar" />
          <SkeletonPulse className="memora-skeleton-line memora-skeleton-line-xs" />
        </div>
      </div>
      <div className="memora-deck-row-actions">
        <SkeletonPulse className="memora-skeleton-btn" />
      </div>
    </article>
  );
}

export function CardRowSkeleton() {
  return (
    <article className="memora-card-row memora-skeleton-row" aria-hidden>
      <div className="memora-card-row-main">
        <SkeletonPulse className="memora-skeleton-line memora-skeleton-line-sm" />
        <SkeletonPulse className="memora-skeleton-block" />
        <SkeletonPulse className="memora-skeleton-line memora-skeleton-meta" />
      </div>
      <div className="memora-card-row-actions">
        <SkeletonPulse className="memora-skeleton-btn" />
        <SkeletonPulse className="memora-skeleton-btn" />
      </div>
    </article>
  );
}

export function ListLoadingSkeleton({
  variant,
  count = 3,
  label,
}: {
  variant: "deck" | "card";
  count?: number;
  label: string;
}) {
  const Item = variant === "deck" ? DeckRowSkeleton : CardRowSkeleton;

  return (
    <div className="memora-list-loading" role="status" aria-live="polite" aria-label={label}>
      <div className="memora-list-loading-head">
        <MemoraLoader size="sm" label={label} />
      </div>
      <div className={variant === "deck" ? "memora-deck-list" : "memora-card-list"}>
        {Array.from({ length: count }, (_, index) => (
          <Item key={index} />
        ))}
      </div>
    </div>
  );
}

export function PageLoading({ label = t("common.loading") }: { label?: string }) {
  return (
    <div className="memora-page-loading">
      <MemoraLoader size="lg" label={label} />
    </div>
  );
}
