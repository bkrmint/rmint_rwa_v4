"use client";

import { useLogout } from "@account-kit/react";
import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LogoutPage() {
  const router = useRouter();
  const { logout, isLoggingOut, error } = useLogout({
    onSuccess: () => {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => {
        localStorage.removeItem("alchemy-signer-session");
        window.location.href = "/auth/login";
      });
    },
    onError: () => {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => {
        window.location.href = "/auth/login";
      });
    },
  });

  const handleLogout = () => {
    if (isLoggingOut) return;
    logout();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="rounded-lg border border-border bg-card p-6 w-full max-w-md shadow-sm">
        <div className="flex justify-center mb-6">
          <span className="text-3xl font-bold text-primary">RMINT</span>
        </div>

        <h1 className="text-2xl font-bold text-center mb-6">Logout</h1>

        <div className="space-y-4">
          <p className="text-center text-muted-foreground">Are you sure you want to log out?</p>
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="w-full"
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging out...
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </>
            )}
          </Button>
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="w-full"
            disabled={isLoggingOut}
          >
            Cancel
          </Button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
            Error during logout. Please try again.
          </div>
        )}
      </div>
    </div>
  );
}
