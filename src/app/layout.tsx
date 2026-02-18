import React from "react";
import { cookieToInitialState } from "@account-kit/core";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { config } from "../config";
import "./globals.css";
import { Providers } from "@/providers";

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
  // Read the rmint-platform-role cookie on the server and convert to lowercase
  const cookieStore = cookies();
  const rawRole = cookieStore.get('rmint-platform-role')?.value;
  const userRole = rawRole?.toLowerCase() as "admin" | "investor" | "chef" | "compliance" | "legal" | "auditor" | "ai" | "restaurant" | undefined;

  console.log('RootLayout - Raw role:', rawRole, 'Converted role:', userRole); // Debug log

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-background">
        <Providers userRole={userRole}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
