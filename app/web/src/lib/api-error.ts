import { ApiError, parseApiError as parseSharedApiError } from "@memora/shared";

import { t } from "@/lib/i18n";

export { ApiError };

/** Parse FastAPI error bodies into a single user-facing string. */
export function parseApiError(
  body: unknown,
  fallback = t("errors.generic"),
): string {
  return parseSharedApiError(body, fallback);
}

/**
 * Hook for mapping known API English messages → locale.
 * Identity for now; keep call sites so localization can land without churn.
 */
export function localizeApiMessage(message: string): string {
  return message;
}
