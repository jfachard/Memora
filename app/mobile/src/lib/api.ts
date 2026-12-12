import { createApiClient } from "@memora/shared";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./auth-storage";
import { API_URL } from "./config";

const client = createApiClient({
  baseUrl: API_URL,
  tokenStore: {
    getAccessToken,
    getRefreshToken,
    setTokens,
    clearTokens,
  },
  onUnauthorizedMessage: "Session expired",
});

export const apiFetch = client.apiFetch;
export const authRequest = client.authRequest;
