import { createApiClient } from "@memora/shared";

import { API_URL } from "./config";
import { localizeApiMessage, parseApiError } from "./api-error";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "./auth-storage";
import { t } from "./i18n";

const client = createApiClient({
  baseUrl: API_URL,
  tokenStore: {
    getAccessToken,
    getRefreshToken,
    setTokens,
    clearTokens,
  },
  onUnauthorizedMessage: t("errors.sessionExpired"),
  parseError: (body, fallback) => localizeApiMessage(parseApiError(body, fallback)),
});

export const apiFetch = client.apiFetch;
export const authRequest = client.authRequest;
