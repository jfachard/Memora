"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth-storage";
import { ROUTES } from "@/lib/routes";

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
    }
  }, [router]);

  if (!ready || !ok) {
    return null;
  }

  return children;
}
