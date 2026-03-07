"use client";

import { useRouter } from "next/navigation";
import { AuthCard, useUser, useSmartAccountClient } from "@account-kit/react";
import { useEffect, useState } from "react";

const ROLE_DASHBOARDS: Record<string, string> = {
  investor: "/investor/profile/details",
  chef: "/chef/profile/details",
  admin: "/admin/restaurants/portfolio",
  compliance: "/admin/restaurants/portfolio",
  godmode: "/admin/restaurants/portfolio",
  pending: "/onboarding",
  onboarding: "/onboarding",
};

export default function LoginPage() {
  const router = useRouter();
  const user = useUser();
  const { address } = useSmartAccountClient({});
  const [status, setStatus] = useState<"idle" | "registering" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !address) return;
    if (status === "registering") return;

    setStatus("registering");

    (async () => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            walletAddress: address,
            email: user.email ?? undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "Registration failed");
          setStatus("error");
          return;
        }

        const role = data.user?.role || "pending";
        const userStatus = data.user?.userStatus || "onboarding";

        if (data.status === "new" || role === "pending" || userStatus === "onboarding") {
          router.push("/onboarding");
        } else {
          const destination = ROLE_DASHBOARDS[role] || "/onboarding";
          router.push(destination);
        }
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Network error");
        setStatus("error");
      }
    })();
  }, [user, address, router, status]);

  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8">
      <div className="rounded-lg border border-border bg-card p-6 w-full shadow-sm">
        <div className="flex justify-center mb-6">
          <span className="text-3xl font-bold text-primary">RMINT</span>
        </div>

        <h1 className="text-2xl font-bold text-center mb-2">Welcome</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Sign in or create an account to get started
        </p>

        {status === "registering" && (
          <div className="flex flex-col items-center mb-4">
            <div className="animate-spin h-8 w-8 border-4 border-primary rounded-full border-t-transparent mb-2" />
            <p className="text-sm text-muted-foreground">Setting up your account...</p>
          </div>
        )}

        {status === "error" && errorMsg && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm text-center">
            {errorMsg}
          </div>
        )}

        <div className="w-full">
          <AuthCard />
        </div>
      </div>
    </div>
  );
}
