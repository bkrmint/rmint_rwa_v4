"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminLogoutPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // In a real app, you would call your API to invalidate the session/token
        // Example: await fetch('/api/auth/admin/logout', { method: 'POST' });
        
        // Clear cookies/local storage
        document.cookie = "auth-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "user-role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        localStorage.removeItem("admin-session");
        sessionStorage.removeItem("admin-permissions");
        
        // Wait a moment to show feedback
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setIsLoading(false);
      } catch (e) {
        console.error("Admin logout error:", e);
        setError("There was an error signing you out. Please try again or contact system support.");
        setIsLoading(false);
      }
    };
    
    performLogout();
  }, []);
  
  const handleRedirect = () => {
    router.push("/admin/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md border-primary/20">
        <CardHeader className="text-center">
          <div className="mx-auto my-2 rounded-full bg-primary/10 p-3 w-12 h-12 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Admin Session Ended</CardTitle>
          <CardDescription>
            {isLoading ? "Securely terminating your admin session..." : "Your admin session has been securely terminated"}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {error && (
            <div className="bg-destructive/10 text-destructive text-center rounded-md p-3 mb-4">
              {error}
            </div>
          )}
          
          {!isLoading && !error && (
            <div className="text-center text-muted-foreground">
              <p className="mb-2">You have been successfully logged out of the admin portal.</p>
              <p className="text-sm">For security reasons, please close this browser window.</p>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex justify-center">
          {!isLoading && (
            <Button onClick={handleRedirect} className="w-button-md">
              Return to Login
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
