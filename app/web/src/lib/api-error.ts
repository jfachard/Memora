import { ApiError, parseApiError as parseSharedApiError } from "@memora/shared";

import { t } from "@/lib/i18n";

export { ApiError };

export function parseApiError(
  body: unknown,
  fallback = t("errors.generic"),
): string {
  return parseSharedApiError(body, fallback);
}

export function localizeApiMessage(message: string): string {
  return message;
}
