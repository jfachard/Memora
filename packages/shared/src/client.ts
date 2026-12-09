import { ApiError, parseApiError } from "./errors";
import { API_PATHS } from "./paths";
import type { AuthTokens } from "./types";

export type TokenStore = {
  getAccessToken(): string | null | Promise<string | null>;
  getRefreshToken(): string | null | Promise<string | null>;
  setTokens(tokens: AuthTokens): void | Promise<void>;
  clearTokens(): void | Promise<void>;
};

export type ApiClientOptions = {
  baseUrl: string;
  tokenStore: TokenStore;
  fetchImpl?: typeof fetch;
  onUnauthorizedMessage?: string;
  parseError?: (body: unknown, fallback: string) => string;
};

export type ApiClient = {
  apiFetch: <T>(path: string, options?: RequestInit, allowRefresh?: boolean) => Promise<T>;
  authRequest: <T>(path: string, body: unknown) => Promise<T>;
};

export function createApiClient(options: ApiClientOptions): ApiClient {
  const {
    baseUrl,
    tokenStore,
    fetchImpl = fetch,
    onUnauthorizedMessage = "Session expired",
    parseError = parseApiError,
  } = options;

  const root = baseUrl.replace(/\/$/, "");
  let refreshInFlight: Promise<boolean> | null = null;

  async function refreshAccessToken(): Promise<boolean> {
    const refreshToken = await tokenStore.getRefreshToken();
    if (!refreshToken) {
      await tokenStore.clearTokens();
      return false;
    }

    try {
      const res = await fetchImpl(`${root}${API_PATHS.auth.refresh}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        await tokenStore.clearTokens();
        return false;
      }

      const tokens = (await res.json()) as AuthTokens;
      await tokenStore.setTokens(tokens);
      return true;
    } catch {
      await tokenStore.clearTokens();
      return false;
    }
  }

  async function ensureRefreshed(): Promise<boolean> {
    if (!refreshInFlight) {
      refreshInFlight = refreshAccessToken().finally(() => {
        refreshInFlight = null;
      });
    }
    return refreshInFlight;
  }

  async function apiFetch<T>(
    path: string,
    requestOptions: RequestInit = {},
    allowRefresh = true,
  ): Promise<T> {
    const headers = new Headers(requestOptions.headers);
    const accessToken = await tokenStore.getAccessToken();

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    if (
      requestOptions.body &&
      !(requestOptions.body instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetchImpl(`${root}${path}`, {
      ...requestOptions,
      headers,
    });

    if (res.status === 401 && allowRefresh && (await tokenStore.getRefreshToken())) {
      const refreshed = await ensureRefreshed();
      if (refreshed) {
        return apiFetch<T>(path, requestOptions, false);
      }
      throw new ApiError(401, onUnauthorizedMessage);
    }

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const message = parseError(body, "Something went wrong");
      throw new ApiError(res.status, message);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    return res.json() as Promise<T>;
  }

  async function authRequest<T>(path: string, body: unknown): Promise<T> {
    const res = await fetchImpl(`${root}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorBody = await res.json().catch(() => null);
      const message = parseError(errorBody, "Something went wrong");
      throw new ApiError(res.status, message);
    }

    return res.json() as Promise<T>;
  }

  return { apiFetch, authRequest };
}
