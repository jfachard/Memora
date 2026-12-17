"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { logoutSession } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

/** Clears the session then sends the user to login. */
export function useSignOut() {
  const router = useRouter();

  return useCallback(async () => {
    await logoutSession();
    router.replace(ROUTES.login);
  }, [router]);
}
