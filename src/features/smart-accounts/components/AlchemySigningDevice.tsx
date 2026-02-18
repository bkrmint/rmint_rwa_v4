"use client";

import { useState } from "react";
import { Smartphone, Info, Trash2, AlertCircle, Mail, KeyRound, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import MfaSetupModal from "./MfaSetupModal";

// Mock data for passkeys and MFA
const mockPasskeys = [
  {
    id: "1",
    name: "iPhone",
    registeredDate: "Jan 20",
    details: true,
    active: true,
  },
];

const mockEmail = {
  email: "user@example.com",
  active: true,
};

export default function AlchemySigningDevice() {
  const [passkeys, setPasskeys] = useState(mockPasskeys);
  const [mfaConfigured, setMfaConfigured] = useState(false);
  const [mfaModalOpen, setMfaModalOpen] = useState(false);

  const handleAddPasskey = () => {
    toast.info("Initiating adding a new device/passkey as signer...");
  };

  const handleViewDetails = (id: string) => {
    toast.info("Viewing device details");
  };

  const handleRevoke = (id: string) => {
    setPasskeys(passkeys.filter((p) => p.id !== id));
    toast.success("Device/passkey revoked");
  };

  const handleSetupMfa = () => {
    setMfaModalOpen(true);
    toast.success("Authenticator app MFA setup started");
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Smart account signers & MFA</h1>
        <p className="text-sm text-muted-foreground">
          Manage the signers and multi-factor authentication (MFA) that secure your RMINT smart account actions.
        </p>

        {/* Primary Signing Methods Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Primary signing method(s) (managed via Alchemy Account Kit):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Passkeys */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <KeyRound className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Passkeys</span>
                </div>
                <div className="space-y-3">
                  {passkeys.map((pk) => (
                    <div key={pk.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{pk.name}</p>
                          <p className="text-xs text-muted-foreground">Registered {pk.registeredDate}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(pk.id)}>
                          Details
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleRevoke(pk.id)}>
                          Revoke
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button variant="default" className="gap-2" onClick={handleAddPasskey}>
                    <PlusCircle className="h-5 w-5" />
                    Add new device/passkey as signer
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Email Link/OTP as Primary Factor Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Email link/OTP as primary factor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Email link/OTP as primary factor</span>
            </div>
            <div className="flex items-center gap-2 p-3 border rounded-md">
              <span className="font-mono">{mockEmail.email}</span>
              {mockEmail.active && (
                <Badge className="ml-2 bg-success/10 text-success border-success/20">Active</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Multi-Factor Authentication Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Multi-factor authentication (MFA - Authenticator App):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              <span className="font-medium text-warning">{mfaConfigured ? "MFA Configured" : "MFA Not Configured"}</span>
            </div>
            {!mfaConfigured && (
              <div className="mb-4">
                <div className="bg-warning/10 border border-warning/20 rounded-md p-3 text-warning mb-2">
                  Add an authenticator app (Google Auth, Authy) for enhanced security on critical transactions.
                </div>
                <Button variant="destructive" size="lg" onClick={handleSetupMfa}>
                  Setup authenticator app MFA
                </Button>
              </div>
            )}
            {mfaConfigured && (
              <div className="mb-4">
                <div className="bg-success/10 border border-success/20 rounded-md p-3 text-success mb-2">
                  Authenticator app MFA is configured and active.
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Recovery Options Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Account recovery options (via Alchemy Account Kit):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              <span>No additional recovery options configured.</span>
            </div>
          </CardContent>
        </Card>
      </div>
      <MfaSetupModal open={mfaModalOpen} onOpenChange={setMfaModalOpen} />
    </div>
  );
} 