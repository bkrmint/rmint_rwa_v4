"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Check, PauseCircle, PlayCircle, Settings, Users, ShieldAlert } from "lucide-react";

interface AdminControlsTabProps {
  rmotContractAddress: string;
}

export default function AdminControlsTab({ rmotContractAddress }: AdminControlsTabProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [isWhitelistActive, setIsWhitelistActive] = useState(true);
  
  // In a real implementation, these functions would call actual APIs or smart contract methods
  const handleTogglePause = () => {
    setIsPaused(!isPaused);
    // In real implementation: call contract method to pause/unpause
  };
  
  const handleToggleWhitelist = () => {
    setIsWhitelistActive(!isWhitelistActive);
    // In real implementation: call contract method to toggle whitelist
  };
  
  const handleEmergencyAction = () => {
    // In real implementation: show confirmation dialog and call emergency functions
    alert("Emergency action would be triggered here");
  };
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Settings className="h-4 w-4" />
            Basic Controls
          </CardTitle>
          <CardDescription>Manage token transfer and trading settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center p-2 rounded-md hover:bg-muted/40">
            <div>
              <p className="text-sm font-medium">Transfer Status</p>
              <p className="text-xs text-muted-foreground">
                {isPaused 
                  ? "Transfers are currently paused" 
                  : "Transfers are currently active"}
              </p>
            </div>
            <Button
              variant={isPaused ? "outline" : "destructive"}
              size="sm"
              onClick={handleTogglePause}
            >
              {isPaused ? (
                <>
                  <PlayCircle className="mr-1 h-4 w-4" />
                  Resume
                </>
              ) : (
                <>
                  <PauseCircle className="mr-1 h-4 w-4" />
                  Pause
                </>
              )}
            </Button>
          </div>

          <div className="flex justify-between items-center p-2 rounded-md hover:bg-muted/40">
            <div>
              <p className="text-sm font-medium">Whitelist Enforcement</p>
              <p className="text-xs text-muted-foreground">
                {isWhitelistActive 
                  ? "Only whitelisted wallets can receive tokens" 
                  : "Any wallet can receive tokens"}
              </p>
            </div>
            <Button
              variant={isWhitelistActive ? "default" : "outline"}
              size="sm"
              onClick={handleToggleWhitelist}
            >
              {isWhitelistActive ? (
                <>
                  <Check className="mr-1 h-4 w-4" />
                  Enforced
                </>
              ) : (
                "Enable"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Whitelist Management
          </CardTitle>
          <CardDescription>Manage addresses allowed to hold tokens</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-center py-8">
          <p className="text-muted-foreground">
            This project uses the global KYC whitelist for investors.
          </p>
          <p className="mt-2">
            Manage whitelist access through the centralized KYC dashboard.
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" onClick={() => window.open("/admin/kyc/dashboard", "_blank")}>
            Open KYC Dashboard
          </Button>
        </CardFooter>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-destructive">
            <ShieldAlert className="h-4 w-4" />
            Emergency Controls
          </CardTitle>
          <CardDescription>These actions should only be used in emergencies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-destructive/20 bg-destructive/5 p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="mt-0.5 h-5 w-5 text-destructive" />
              <div>
                <h3 className="text-sm font-medium text-destructive">Emergency Shutdown</h3>
                <div className="text-sm text-muted-foreground mt-1">
                  <p>This will:</p>
                  <ul className="list-disc list-inside ml-1 mt-1 space-y-1">
                    <li>Pause all token transfers immediately</li>
                    <li>Lock treasury withdrawals</li>
                    <li>Alert all stakeholders</li>
                    <li>Create an incident report</li>
                  </ul>
                  <p className="mt-2">Only use in case of security incidents or critical contract vulnerabilities.</p>
                </div>
                <div className="mt-4">
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleEmergencyAction}
                  >
                    Initiate Emergency Shutdown
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
