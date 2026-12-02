import { t } from "@/lib/i18n";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type FastApiErrorBody = {
  detail?: string | { msg: string }[];
};

export function parseApiError(
  body: unknown,
  fallback = t("errors.generic"),
): string {
  if (!body || typeof body !== "object") return fallback;

  const { detail } = body as FastApiErrorBody;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg).join(", ");
  }

  return fallback;
}

export function localizeApiMessage(message: string): string {
  return message;
}
