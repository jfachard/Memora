"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PageLoading } from "@/components/ui/memora-loader";
import { isAuthenticated } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { syncUserTimezone } from "@/lib/timezone";

export function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const authed = isAuthenticated();
    setOk(authed);
    setReady(true);
    if (!authed) {
      router.replace(ROUTES.login);
      return;
    }
    void syncUserTimezone();
  }, [router]);

  if (!ready || !ok) {
    return <PageLoading label={t("auth.preparingSession")} />;
  }

  return children;
}
