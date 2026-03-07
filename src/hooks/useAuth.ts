"use client";

import { useContext } from "react";
import { AuthContext } from "@/providers/AuthProvider";
import type { AuthContextValue, AuthUser } from "@/providers/AuthProvider";

export type { AuthUser, AuthContextValue };

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
