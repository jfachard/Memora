import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { clearTokens } from "@/lib/auth-storage";

/** Revoke refresh tokens on the server, then clear local session. */
export async function logoutSession(): Promise<void> {
  try {
    await apiFetch(API_PATHS.auth.logout, { method: "POST" });
  } catch {
    // Always clear local tokens even if the revoke call fails.
  } finally {
    clearTokens();
  }
}
