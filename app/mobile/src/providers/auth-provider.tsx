import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthTokens } from "@memora/shared";
import * as authStorage from "../lib/auth-storage";

type AuthContextValue = {
  isReady: boolean;
  isAuthenticated: boolean;
  setTokens: (tokens: AuthTokens) => Promise<void>;
  clearTokens: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const ok = await authStorage.isAuthenticated();
        if (!cancelled) setIsAuthenticated(ok);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const setTokens = useCallback(async (tokens: AuthTokens) => {
    await authStorage.setTokens(tokens);
    setIsAuthenticated(true);
  }, []);

  const clearTokens = useCallback(async () => {
    await authStorage.clearTokens();
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isReady, isAuthenticated, setTokens, clearTokens }),
    [isReady, isAuthenticated, setTokens, clearTokens],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
