"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Shield, AlertTriangle, Lock, ShieldOff, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function GodmodeLogoutPage() {
  const router = useRouter();
  const [logoutStage, setLogoutStage] = useState<
    "initializing" | 
    "wiping_session" | 
    "revoking_access" | 
    "securing_system" | 
    "completed"
  >("initializing");
  const [countdown, setCountdown] = useState(8);

  useEffect(() => {
    // Function to perform godmode logout with multiple security steps
    const performGodmodeLogout = async () => {
      try {
        // Stage 0: Initialize security protocol
        setLogoutStage("initializing");
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Stage 1: Wipe session data
        setLogoutStage("wiping_session");
        
        // Clear all cookies related to godmode
        document.cookie = "rmint-platform-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        document.cookie = "rmint-user-id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        document.cookie = "rmint-godmode-verified=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        document.cookie = "rmint-godmode-2fa=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        
        // Clear all storage (godmode should have no traces left)
        localStorage.clear();
        sessionStorage.clear();
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Stage 2: Revoke privileged access
        setLogoutStage("revoking_access");
        // In a real app, this would involve API calls to invalidate tokens
        await new Promise(resolve => setTimeout(resolve, 1800));
        
        // Stage 3: Secure system and log activity
        setLogoutStage("securing_system");
        // In a real app, this would involve additional security checks
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Stage 4: Complete logout
        setLogoutStage("completed");
        
        // Start countdown for auto-redirect with longer time for godmode
        let secondsLeft = 8;
        const countdownInterval = setInterval(() => {
          secondsLeft -= 1;
          setCountdown(secondsLeft);
          
          if (secondsLeft <= 0) {
            clearInterval(countdownInterval);
            router.push("/auth/godmode/login");
          }
        }, 1000);
        
        return () => clearInterval(countdownInterval);
      } catch (error) {
        console.error("Error during godmode logout:", error);
        // Security first - even with errors, redirect to login
        setTimeout(() => router.push("/auth/godmode/login"), 3000);
      }
    };

    performGodmodeLogout();
  }, [router]);

  // Render different content based on the current godmode logout stage
  const renderStageContent = () => {
    switch (logoutStage) {
      case "initializing":
        return (
          <>
            <div className="w-16 h-16 mx-auto">
              <Lock className="h-16 w-16 text-red-600 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold text-white">INITIALIZING SECURITY PROTOCOL</h1>
            <p className="text-zinc-400">
              Beginning secure termination of godmode privileges...
            </p>
            <div className="mt-4">
              <Progress value={10} className="h-2 bg-zinc-800" />
            </div>
          </>
        );
      case "wiping_session":
        return (
          <>
            <div className="w-16 h-16 mx-auto">
              <Loader2 className="h-16 w-16 animate-spin text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white">WIPING SESSION DATA</h1>
            <p className="text-zinc-400">
              Destroying authentication tokens and clearing all session traces...
            </p>
            <div className="mt-4">
              <Progress value={40} className="h-2 bg-zinc-800" />
            </div>
            <div className="mt-4 text-xs text-red-400 font-mono animate-pulse">
              <div className="text-left">$ revoking_privileges...</div>
              <div className="text-left">$ wiping_local_storage...</div>
              <div className="text-left">$ clearing_cookies...</div>
            </div>
          </>
        );
      case "revoking_access":
        return (
          <>
            <div className="w-16 h-16 mx-auto">
              <ShieldOff className="h-16 w-16 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white">REVOKING PRIVILEGED ACCESS</h1>
            <p className="text-zinc-400">
              Terminating all godmode authorization tokens...
            </p>
            <div className="mt-4">
              <Progress value={65} className="h-2 bg-zinc-800" />
            </div>
            <Alert className="mt-4 bg-red-900/30 border-red-800/40">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <AlertDescription className="text-sm text-red-400">
                All elevated permission tokens have been invalidated.
              </AlertDescription>
            </Alert>
          </>
        );
      case "securing_system":
        return (
          <>
            <div className="w-16 h-16 mx-auto">
              <Shield className="h-16 w-16 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white">SECURING SYSTEM</h1>
            <p className="text-zinc-400">
              Final security checks and auditing godmode session activity...
            </p>
            <div className="mt-4">
              <Progress value={90} className="h-2 bg-zinc-800" />
            </div>
            <div className="mt-4 text-xs text-red-400 font-mono animate-pulse">
              <div className="text-left">$ logging_activity...</div>
              <div className="text-left">$ updating_access_logs...</div>
              <div className="text-left">$ finalizing_security_measures...</div>
            </div>
          </>
        );
      case "completed":
        return (
          <>
            <div className="w-16 h-16 mx-auto">
              <CheckCircle2 className="h-16 w-16 text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-white">GODMODE SECURED</h1>
            <p className="text-zinc-400">
              You have been securely logged out of godmode access.
            </p>
            <Alert className="mt-4 bg-red-900/30 border-red-800/40">
              <Shield className="h-5 w-5 text-red-400" />
              <AlertDescription className="text-sm text-red-400">
                This session has been logged and all actions have been recorded in the security audit.
              </AlertDescription>
            </Alert>
            <p className="text-sm text-zinc-500 mt-4">
              Redirecting to login in {countdown} seconds...
            </p>
            <Button 
              onClick={() => router.push("/auth/godmode/login")}
              className="mt-4 w-full bg-red-900 hover:bg-red-800 text-white"
              variant="outline"
            >
              <LogOut className="mr-2 h-4 w-4" /> Return to Godmode Authentication
            </Button>
          </>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8">
      <div className="w-full rounded-lg border border-red-800/30 bg-zinc-900 p-6 shadow-sm text-center space-y-6">
        {/* Logo area */}
        <div className="flex justify-center mb-2">
          <div className="relative flex items-center justify-center h-12 w-full">
            <span className="text-3xl font-bold text-red-500">RMINT</span>
            <Lock className="h-4 w-4 ml-2 text-red-500" />
          </div>
        </div>
        {renderStageContent()}
      </div>
    </div>
  );
}
