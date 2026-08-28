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

export function parseApiError(body: unknown, fallback = "Une erreur est survenue"): string {
  if (!body || typeof body !== "object") return fallback;

  const { detail } = body as FastApiErrorBody;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg).join(", ");
  }

  return fallback;
}

const API_ERROR_MESSAGES: Record<string, string> = {
  "Email or username already taken": "Cet email ou pseudo est déjà utilisé",
  "Email not found": "Email introuvable",
  "Invalid password": "Mot de passe incorrect",
  "Invalid token type": "Session invalide",
  "User not found": "Compte introuvable",
  "Refresh token has been revoked": "Session expirée, reconnectez-vous",
};

export function localizeApiMessage(message: string): string {
  return API_ERROR_MESSAGES[message] ?? message;
}
