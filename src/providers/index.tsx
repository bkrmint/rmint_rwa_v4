"use client";

import { useEffect, useRef } from "react";
import { AlchemyClientState } from "@account-kit/core";
import {
  AlchemyAccountProvider,
  type AlchemyAccountsConfigWithUI,
} from "@account-kit/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren, Suspense } from "react";
import { config, queryClient } from "../config";
import { ThemeProvider } from "next-themes";
import { LayoutClient } from "@/components/layout/layout-client";
import { AuthProvider } from "@/providers/AuthProvider";
import { suppressExtensionErrors } from "@/lib/suppress-extension-errors";

type UserRole = "admin" | "investor" | "chef" | "compliance" | "legal" | "auditor" | "ai" | "restaurant" | undefined;

export const Providers = (
  props: PropsWithChildren<{ initialState?: AlchemyClientState; userRole?: UserRole }>,
) => {
  const ref = useRef<AlchemyAccountsConfigWithUI>();
  if (!ref.current) {
    ref.current = config();
  }

  useEffect(() => suppressExtensionErrors(), []);

  return (
    <Suspense>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <QueryClientProvider client={queryClient}>
          <AlchemyAccountProvider
            config={ref.current as AlchemyAccountsConfigWithUI}
            queryClient={queryClient}
            initialState={props.initialState}
          >
            <AuthProvider>
              <LayoutClient userRole={props.userRole}>
                {props.children}
              </LayoutClient>
            </AuthProvider>
          </AlchemyAccountProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </Suspense>
  );
};
