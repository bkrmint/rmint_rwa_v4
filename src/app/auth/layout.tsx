import type { Metadata } from "next";
import { Providers } from "@/providers";
import { cookieToInitialState } from "@account-kit/core";
import { config } from "@/config";
import { headers } from "next/headers";

// Customize metadata for auth pages
export const metadata: Metadata = {
  title: "Authentication | RMINT",
  description: "Secure authentication portal for RMINT platform",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // This will allow us to persist state across page boundaries
  const initialState = cookieToInitialState(
    // the config here is just used to compute the initial state
    config(),
    headers().get("cookie") ?? undefined,
  );

  return (
    <Providers initialState={initialState}>
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        {children}
      </div>
    </Providers>
  );
}
