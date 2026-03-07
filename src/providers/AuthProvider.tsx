"use client";

import { useLogout, useSmartAccountClient, useUser } from "@account-kit/react";
import { useRouter } from "next/navigation";
import type React from "react";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";

export type AuthUser = {
  id: string;
  walletAddress: string;
  email?: string;
  role: string;
  kycStatus: string;
  userStatus: string;
};

export interface AuthContextValue {
  user: AuthUser | null;
  walletAddress: string | undefined;
  isAuthenticated: boolean;
  isReady: boolean;
  isLoading: boolean;
  isNewUser: boolean;
  error: string | null;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
  alchemyEmail: string | undefined;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const alchemyUser = useUser();
  const { address } = useSmartAccountClient({});
  const { logout: alchemyLogout } = useLogout();
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const authFetch = useCallback(
    async (url: string, options?: RequestInit): Promise<Response> => {
      const headers = new Headers(options?.headers);
      if (address) {
        headers.set("x-wallet-address", address);
      }
      return fetch(url, { ...options, headers, credentials: "include" });
    },
    [address],
  );

  const fetchMe = useCallback(async (walletAddr: string): Promise<AuthUser | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch("/api/auth/me", {
        headers: { "x-wallet-address": walletAddr },
      });

      if (res.status === 404) {
        setUser(null);
        setIsNewUser(true);
        return null;
      }
      if (res.status === 401) {
        setUser(null);
        return null;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user);
      setIsNewUser(false);
      return data.user;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
      return null;
    } finally {
      setIsLoading(false);
      setHasFetched(true);
    }
  }, []);

  const register = useCallback(async (walletAddr: string, email?: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: walletAddr, email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user);
      setIsNewUser(data.status === "new");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
      setHasFetched(true);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      alchemyLogout();
      setUser(null);
      setIsNewUser(false);
      setHasFetched(false);
      router.push("/auth/login");
    } catch (err: unknown) {
      console.error("Logout error:", err);
    }
  }, [alchemyLogout, router]);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!address) return null;
    return fetchMe(address);
  }, [address, fetchMe]);

  useEffect(() => {
    if (alchemyUser && address && !hasFetched) {
      fetchMe(address).then((existing) => {
        if (!existing) {
          register(address, alchemyUser.email ?? undefined);
        }
      });
    } else if (!alchemyUser) {
      setUser(null);
      setIsLoading(false);
    }
  }, [alchemyUser, address, hasFetched, fetchMe, register]);

  const isReady = hasFetched || (!alchemyUser && !isLoading);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      walletAddress: address,
      isAuthenticated: !!alchemyUser && !!user,
      isReady,
      isLoading,
      isNewUser,
      error,
      logout,
      refreshUser,
      authFetch,
      alchemyEmail: alchemyUser?.email ?? undefined,
    }),
    [
      user,
      address,
      alchemyUser,
      isReady,
      isLoading,
      isNewUser,
      error,
      logout,
      refreshUser,
      authFetch,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
