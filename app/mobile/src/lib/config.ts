import Constants from "expo-constants";

function hostFromExpo(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.linkingUri?.replace(/^[a-z]+:\/\//, "").split("/")[0] ??
    null;
  if (!hostUri) return null;
  const host = hostUri.split(":")[0];
  if (!host || host === "127.0.0.1" || host === "localhost") return null;
  return host;
}

/** Override with EXPO_PUBLIC_API_URL; else LAN IP from Expo Go → :8000; else localhost. */
export const API_URL = (() => {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  const host = hostFromExpo();
  if (host) return `http://${host}:8000`;

  return "http://127.0.0.1:8000";
})();
