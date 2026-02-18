"use client";

import { useRouter } from 'next/navigation';
import { AuthCard, useUser } from "@account-kit/react";
import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function InvestorLoginPage() {
  const router = useRouter();
  const user = useUser();

  useEffect(() => {
    if (user) {
      console.log("✅ User authenticated:", user);
      
      // Set role cookie only
      document.cookie = "rmint-platform-role=investor; path=/; SameSite=Lax; Max-Age=2592000";
      console.log("🍪 Role cookie set");
      
      // Redirect to profile
      router.push('/investor/profile/details');
    }
  }, [user]);

  const handleLogout = () => {
    console.log("🔍 Manual logout initiated...");
    router.push('/auth/investor/logout');
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8">
      <div className="rounded-lg border border-border bg-card p-6 w-full shadow-sm">
        <div className="flex justify-center mb-6">
          <div className="relative flex items-center justify-center h-12 w-full">
            <span className="text-3xl font-bold text-primary">RMINT</span>
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-6">Investor Login</h1>

        <div className="w-full">
          <AuthCard />
        </div>

        <div className="mt-4">
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
