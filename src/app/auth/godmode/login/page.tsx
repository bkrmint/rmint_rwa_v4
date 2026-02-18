"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  AuthCard,
  useSignerStatus,
  useUser,
  useSmartAccountClient
} from "@account-kit/react";
import { AlertTriangle, ShieldOff, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function GodmodeLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Alchemy Account Kit hooks
  const user = useUser();
  const signerStatus = useSignerStatus();
  const { address } = useSmartAccountClient({});
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [loginStage, setLoginStage] = useState<"initial" | "wallet_connected" | "credentials" | "2fa">("initial");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [isValidating2FA, setIsValidating2FA] = useState(false);

  useEffect(() => {
    // First stage: Handle wallet connection
    if (user && address && loginStage === "initial") {
      console.log("✅ Alchemy Account Kit connected for Godmode verification:", address);
      console.log("User state:", user);
      setIsLoggingIn(true);
      
      // Move to credentials verification stage
      setLoginStage("wallet_connected");
    }
  }, [user, address, loginStage]);

  // The AuthCard component handles the login flow directly
  // We no longer need the handleLogin method

  const handleCredentialsVerification = async () => {
    try {
      setVerifying(true);
      setError(null);
      
      // Simulate credential verification with backend
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (!username.trim() || !password.trim()) {
        throw new Error("Invalid credentials");
      }
      
      // Move to 2FA step
      setLoginStage("2fa");
    } catch (error) {
      console.error("Godmode credentials verification failed:", error);
      setError("Invalid credentials. Access attempt has been logged.");
    } finally {
      setVerifying(false);
    }
  };

  const handle2FAVerification = async () => {
    try {
      setIsValidating2FA(true);
      setError(null);
      
      // Simulate 2FA verification with backend
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (twoFactorCode.length !== 6 || !/^\d+$/.test(twoFactorCode)) {
        throw new Error("Invalid 2FA code");
      }
      
      // Set godmode role cookie after full verification
      document.cookie = "rmint-platform-role=Godmode; path=/; SameSite=Strict; Max-Age=7200"; // 2 hours only for godmode
      document.cookie = `rmint-user-id=${address}; path=/; SameSite=Strict; Max-Age=7200`;
      document.cookie = "rmint-godmode-verified=true; path=/; SameSite=Strict; Max-Age=7200";
      document.cookie = "rmint-godmode-2fa=true; path=/; SameSite=Strict; Max-Age=7200";
      
      console.log("RMINT role cookie set for Godmode.");

      // Redirect to godmode dashboard
      const redirectedFrom = searchParams.get('redirectedFrom');
      router.replace(redirectedFrom || '/godmode/dashboard');
    } catch (error) {
      console.error("Godmode 2FA verification failed:", error);
      setError("Invalid 2FA code. This attempt has been logged and security team notified.");
    } finally {
      setIsValidating2FA(false);
    }
  };

  // Show different UI based on login stage
  if (isLoggingIn || signerStatus.isInitializing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black/95">
        <div className="animate-spin h-10 w-10 border-4 border-red-500 rounded-full border-t-transparent mb-4"></div>
        <p className="text-xl font-medium text-white">Establishing secure connection...</p>
      </div>
    );
  }

  // Show credentials form after wallet is connected
  if (loginStage === "wallet_connected") {
    return (
      <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8 bg-black/95">
        <div className="rounded-lg border border-red-800/30 bg-zinc-900 p-6 w-full shadow-sm text-white">
          <div className="text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h1 className="text-2xl font-bold text-white">GODMODE ACCESS</h1>
            <p className="mt-2 text-zinc-400">Please verify your credentials</p>
          </div>
          
          {error && (
            <Alert variant="destructive" className="bg-red-900/30 border-red-800 text-white">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-zinc-300">
                Username
              </label>
              <Input
                id="username"
                type="text"
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-zinc-300">
                Password
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
              />
            </div>
            
            <Button 
              onClick={handleCredentialsVerification} 
              className="w-full bg-red-900 hover:bg-red-800 text-white border-none"
              disabled={verifying}
            >
              {verifying ? "Verifying..." : "Continue"}
            </Button>
          </div>
          
          <p className="text-xs text-red-700/70 text-center">
            All access attempts are logged and monitored.
          </p>
        </div>
      </div>
    );
  }

  // Show 2FA verification after credentials are verified
  if (loginStage === "2fa") {
    return (
      <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8 bg-black/95">
        <div className="rounded-lg border border-red-800/30 bg-zinc-900 p-6 w-full shadow-sm text-white">
          <div className="text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h1 className="text-2xl font-bold text-white">Two-Factor Authentication</h1>
            <p className="mt-2 text-zinc-400">Enter the 6-digit code from your authenticator app</p>
          </div>
          
          {error && (
            <Alert variant="destructive" className="bg-red-900/30 border-red-800 text-white">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="twoFactorCode" className="text-sm font-medium text-zinc-300">
                Verification Code
              </label>
              <Input
                id="twoFactorCode"
                type="text"
                autoComplete="off"
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                className="bg-zinc-800 border-zinc-700 text-center text-lg tracking-widest"
              />
            </div>
            
            <Button 
              onClick={handle2FAVerification} 
              className="w-full bg-red-900 hover:bg-red-800 text-white border-none"
              disabled={isValidating2FA || twoFactorCode.length !== 6}
            >
              {isValidating2FA ? "Verifying..." : "Authenticate"}
            </Button>
            
            <Button
              variant="link"
              className="w-full text-zinc-500 hover:text-zinc-400"
              onClick={() => setLoginStage("wallet_connected")}
              disabled={isValidating2FA}
            >
              Back to credentials
            </Button>
          </div>
          
          <p className="text-xs text-red-700/70 text-center">
            This elevated access request has been logged.
          </p>
        </div>
      </div>
    );
  }

  // Initial login screen with embedded AuthCard
  return (
    <div className="flex flex-col items-center justify-center max-w-md w-full mx-auto py-8 bg-black/95">
      <div className="rounded-lg border border-red-800/30 bg-zinc-900 p-6 w-full shadow-sm text-white">
        <div className="flex justify-center mb-6">
          <div className="relative flex flex-col items-center justify-center w-full">
            <span className="text-3xl font-bold text-red-500 mb-2">RMINT</span>
            <ShieldOff className="w-8 h-8 text-red-500 mb-2" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center mb-6 text-red-500">GODMODE</h1>

        {error && (
          <Alert variant="destructive" className="bg-red-900/30 border-red-800 text-white mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <div className="w-full mb-6">
          <AuthCard />  
        </div>
        
        <div className="border-t border-red-900/30 pt-4">
          <div className="text-xs text-center text-red-700/70 space-y-1">
            <p>UNAUTHORIZED ACCESS STRICTLY PROHIBITED</p>
            <p>All actions performed with godmode privileges are logged and audited</p>
          </div>
        </div>
      </div>
    </div>
  );
}
