"use client";

import { useRouter } from 'next/navigation';
import { useLogout } from "@account-kit/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function InvestorLogoutPage() {
  const router = useRouter();
  const { logout, isLoggingOut, error } = useLogout({
    onSuccess: () => {
      console.log("✅ Alchemy logout successful");
      // Clear our app-specific cookies
      const cookies = [
        'rmint-platform-role',
        'rmint-user-id'
      ];

      cookies.forEach(cookie => {
        console.log(`🗑️ Clearing cookie: ${cookie}`);
        document.cookie = `${cookie}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      });

      // Also clear Alchemy Account Kit's local storage session
      console.log("🗑️ Clearing localStorage item: alchemy-signer-session");
      localStorage.removeItem('alchemy-signer-session');

      // Force a hard reload to clear all states
      console.log("🔄 Reloading page...");
      window.location.href = '/auth/investor/login';
    },
    onError: (error) => {
      console.error("❌ Alchemy logout error:", error);
      // Even if there's an error, try to redirect
      window.location.href = '/auth/investor/login';
    }
  });

  const handleLogout = () => {
    console.log("🔍 Starting logout process...");
    logout();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="rounded-lg border border-border bg-card p-6 w-full max-w-md shadow-sm">
        <div className="flex justify-center mb-6">
          <div className="relative flex items-center justify-center h-12 w-full">
            <span className="text-3xl font-bold text-primary">RMINT</span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center mb-6">Logout</h1>

        {isLoggingOut ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin h-10 w-10 border-4 border-blue-600 rounded-full border-t-transparent mb-4"></div>
            <p className="text-xl font-medium">Logging out...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-center text-muted-foreground">
              Are you sure you want to log out?
            </p>
            <Button 
              onClick={handleLogout}
              variant="destructive"
              className="w-full"
              disabled={isLoggingOut}
            >
              <LogOut className="mr-2 h-4 w-4" /> 
              {isLoggingOut ? "Logging out..." : "Logout"}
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
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600">
            Error during logout. Please try again.
          </div>
        )}
      </div>
    </div>
  );
}
