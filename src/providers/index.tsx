"use client";

import React, { useRef } from "react";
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

type UserRole = "admin" | "investor" | "chef" | "compliance" | "legal" | "auditor" | "ai" | "restaurant" | undefined;

export const Providers = (
  props: PropsWithChildren<{ initialState?: AlchemyClientState; userRole?: UserRole }>,
) => {
  const ref = useRef<AlchemyAccountsConfigWithUI>();
  if (!ref.current) {
    ref.current = config();
  }

  return (
    <Suspense>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <QueryClientProvider client={queryClient}>
          <AlchemyAccountProvider
            config={ref.current!}
            queryClient={queryClient}
            initialState={props.initialState}
          >
            <LayoutClient userRole={props.userRole}>
              {props.children}
            </LayoutClient>
          </AlchemyAccountProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </Suspense>
  );
};
