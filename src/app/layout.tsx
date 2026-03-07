import React from "react";
import { cookieToInitialState } from "@account-kit/core";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { config } from "../config";
import "@copilotkit/react-ui/styles.css";
import "./globals.css";
import { Providers } from "@/providers";
import { verifySignedValue } from "@/lib/cookies";

// Import fonts
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/lora/400.css";
import "@fontsource/lora/500.css";
import "@fontsource/lora/600.css";
import "@fontsource/lora/700.css";
import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/500.css";
import "@fontsource/open-sans/600.css";
import "@fontsource/open-sans/700.css";

export const metadata: Metadata = {
  title: "RMINT Platform",
  description: "Your secure, compliant, and intuitive platform for Real World Assets",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialState = cookieToInitialState(
    config(),
    headers().get("cookie") ?? undefined,
  );

  const cookieHeader = headers().get("cookie") ?? "";
  const signedRole = cookieHeader
    .split(";")
    .map((c) => c.trim().split("="))
    .find(([k]) => k === "rmint-platform-role")?.[1];

  let userRole: "admin" | "investor" | "chef" | "compliance" | "legal" | "auditor" | "ai" | "restaurant" | undefined;
  if (signedRole) {
    const verified = verifySignedValue(signedRole);
    if (verified) {
      userRole = verified.toLowerCase() as typeof userRole;
    } else if (/^[a-zA-Z]+$/.test(signedRole)) {
      userRole = signedRole.toLowerCase() as typeof userRole;
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-background">
        <Providers initialState={initialState} userRole={userRole}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
