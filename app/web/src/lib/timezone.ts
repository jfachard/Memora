import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

export function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Sync browser timezone to the API when it differs from the stored profile. */
export async function syncUserTimezone(): Promise<UserProfile | null> {
  try {
    const me = await apiFetch<UserProfile>(API_PATHS.auth.me);
    const browserTz = detectBrowserTimezone();
    if (!browserTz || me.timezone === browserTz) return me;

    return apiFetch<UserProfile>(API_PATHS.auth.me, {
      method: "PATCH",
      body: JSON.stringify({ timezone: browserTz }),
    });
  } catch {
    return null;
  }
}
