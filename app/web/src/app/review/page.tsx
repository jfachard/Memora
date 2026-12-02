"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { AppHeader } from "@/components/layout/app-header";
import { ReviewSession } from "@/components/review/review-session";
import { PageLoading } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";

function ReviewPageContent() {
  const searchParams = useSearchParams();
  const deckId = searchParams.get("deck_id");

  return (
    <>
      <AppHeader />
      <main className="memora-page">
        <div className="memora-container memora-review-container">
          <ReviewSession deckId={deckId} />
        </div>
      </main>
    </>
  );
}

export default function ReviewPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<PageLoading label={t("review.opening")} />}>
        <ReviewPageContent />
      </Suspense>
    </RequireAuth>
  );
}
