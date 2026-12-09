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
  fallback = "Something went wrong",
): string {
  if (!body || typeof body !== "object") return fallback;

  const { detail } = body as FastApiErrorBody;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => (typeof item?.msg === "string" ? item.msg : null))
      .filter(Boolean)
      .join(", ");
  }

  return fallback;
}
