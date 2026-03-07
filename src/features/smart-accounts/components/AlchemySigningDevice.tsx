"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Smartphone,
  AlertCircle,
  Mail,
  KeyRound,
  PlusCircle,
  Trash2,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import {
  useUser,
  useSmartAccountClient,
  useMFA,
  useSigner,
  useExportAccount,
} from "@account-kit/react";
import { useAuth } from "@/hooks/useAuth";
import { QRCodeSVG } from "qrcode.react";
import type { MfaFactor } from "@account-kit/signer";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function MfaSetupInline({ onComplete }: { onComplete: () => void }) {
  const { addMFA, verifyMFA } = useMFA();
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");

  const handleSetup = () => {
    addMFA.mutate(
      { multiFactorType: "totp" },
      {
        onSuccess: (result) => {
          setQrCodeUrl(result.multiFactorTotpUrl);
          setFactorId(result.multiFactorId);
        },
      }
    );
  };

  const handleVerify = () => {
    verifyMFA.mutate(
      { multiFactorId: factorId, multiFactorCode: code },
      {
        onSuccess: () => {
          setQrCodeUrl("");
          setFactorId("");
          setCode("");
          onComplete();
        },
      }
    );
  };

  if (!qrCodeUrl) {
    return (
      <div className="mt-4 p-4 border border-border rounded-lg bg-muted/30">
        <p className="text-sm font-medium mb-2">Add Authenticator App</p>
        <p className="text-sm text-muted-foreground mb-3">
          Use Google Authenticator, Authy, or 1Password to generate time-based verification codes.
        </p>
        <Button variant="destructive" size="lg" onClick={handleSetup} disabled={addMFA.isPending}>
          {addMFA.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          {addMFA.isPending ? "Setting up..." : "Setup authenticator app MFA"}
        </Button>
        {addMFA.isError && (
          <div className="mt-3 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {addMFA.error.message}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-4 p-4 border border-border rounded-lg bg-muted/30">
      <p className="text-sm font-medium mb-3">Scan QR Code with your authenticator app</p>
      <div className="flex flex-col items-center gap-4">
        <div className="p-4 bg-white rounded-lg">
          <QRCodeSVG value={qrCodeUrl} size={180} />
        </div>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          After scanning, enter the 6-digit code from your authenticator app to complete setup.
        </p>
        <div className="flex gap-2 w-full max-w-xs">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            maxLength={6}
            className="flex-1 px-3 py-2 border border-input rounded-md text-center text-lg tracking-[0.3em] font-mono bg-background"
          />
          <Button onClick={handleVerify} disabled={verifyMFA.isPending || code.length !== 6}>
            {verifyMFA.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
          </Button>
        </div>
        {verifyMFA.isError && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            Invalid code. Please try again.
          </div>
        )}
        {verifyMFA.isSuccess && (
          <div className="flex items-center gap-2 text-sm text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            Authenticator set up successfully!
          </div>
        )}
      </div>
    </div>
  );
}

export default function AlchemySigningDevice() {
  const alchemyUser = useUser();
  const { isLoadingClient } = useSmartAccountClient({});
  const { walletAddress: address } = useAuth();
  const { getMFAFactors, removeMFA, isReady: mfaReady } = useMFA();

  const signer = useSigner();

  const [factors, setFactors] = useState<MfaFactor[]>([]);
  const [mfaLoaded, setMfaLoaded] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingPasskey, setAddingPasskey] = useState(false);
  const [showExport, setShowExport] = useState(false);

  const {
    exportAccount,
    isExported,
    isExporting,
    ExportAccountComponent,
    error: exportError,
  } = useExportAccount({
    params: { iframeContainerId: "export-account-iframe" },
  });

  const loadFactors = useCallback(() => {
    if (!mfaReady) return;
    getMFAFactors.mutate(undefined, {
      onSuccess: (result) => {
        setFactors(result.multiFactors);
        setMfaLoaded(true);
      },
      onError: () => {
        setMfaLoaded(true);
      },
    });
  }, [mfaReady]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadFactors();
  }, [loadFactors]);

  const handleRemoveFactor = (multiFactorId: string) => {
    setRemovingId(multiFactorId);
    removeMFA.mutate(
      { multiFactorIds: [multiFactorId] },
      {
        onSuccess: () => {
          setFactors((prev) => prev.filter((f) => f.multiFactorId !== multiFactorId));
          setRemovingId(null);
          toast.success("Authenticator removed successfully.");
        },
        onError: () => {
          setRemovingId(null);
          toast.error("Failed to remove authenticator.");
        },
      }
    );
  };

  const handleAddPasskey = async () => {
    if (!signer) {
      toast.error("Signer not available. Please log in via Alchemy first.");
      return;
    }
    setAddingPasskey(true);
    try {
      const authenticatorIds = await signer.addPasskey();
      if (authenticatorIds && authenticatorIds.length > 0) {
        toast.success(
          `Passkey added successfully! (${authenticatorIds.length} credential(s) registered)`
        );
      } else {
        toast.success("Passkey registered successfully!");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (message.includes("NotAllowedError") || message.includes("cancelled")) {
        toast.info("Passkey creation cancelled.");
      } else {
        toast.error(`Failed to add passkey: ${message}`);
      }
    } finally {
      setAddingPasskey(false);
    }
  };

  if (isLoadingClient) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "Not deployed";

  const hasMfaConfigured = factors.length > 0;

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Smart account signers & MFA</h1>
        <p className="text-sm text-muted-foreground">
          Manage the signers and multi-factor authentication (MFA) that secure your RMINT
          smart account ({truncatedAddress}).
        </p>

        {/* Card 1: Primary signing methods - Passkeys */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">
              Primary signing method(s) (managed via Alchemy Account Kit):
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <KeyRound className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Passkeys</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">This device</p>
                        <p className="text-xs text-muted-foreground">Active session</p>
                      </div>
                    </div>
                    <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <Button
                    variant="default"
                    className="gap-2"
                    onClick={handleAddPasskey}
                    disabled={addingPasskey || !signer}
                  >
                    {addingPasskey ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <PlusCircle className="h-5 w-5" />
                    )}
                    {addingPasskey
                      ? "Registering passkey..."
                      : "Add new device/passkey as signer"}
                  </Button>
                  {!signer && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Passkey management requires Alchemy authentication.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Email auth */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Email link/OTP as primary factor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">Email authentication</span>
            </div>
            <div className="flex items-center gap-2 p-3 border rounded-md">
              <span className="font-mono">
                {alchemyUser?.email || "No email configured"}
              </span>
              {alchemyUser?.email && (
                <Badge className="ml-2 bg-success/10 text-success border-success/20">Active</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Card 3: MFA - Real integration via useMFA() */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">
              Multi-factor authentication (MFA - Authenticator App):
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!mfaReady ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm">
                  MFA management requires Alchemy authentication. If you logged in via dev
                  test-accounts, this feature is unavailable.
                </span>
              </div>
            ) : !mfaLoaded ? (
              <div className="flex items-center gap-2 text-muted-foreground py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading MFA settings...</span>
              </div>
            ) : (
              <>
                {hasMfaConfigured ? (
                  <div>
                    <div className="bg-success/10 border border-success/20 rounded-md p-3 text-success mb-4">
                      Authenticator app MFA is configured and active.
                    </div>
                    <ul className="space-y-2">
                      {factors.map((factor) => (
                        <li
                          key={factor.multiFactorId}
                          className="flex items-center justify-between p-3 border rounded-md"
                        >
                          <div className="flex items-center gap-3">
                            <KeyRound className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">
                                {factor.multiFactorType === "totp"
                                  ? "Authenticator App (TOTP)"
                                  : factor.multiFactorType}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: {factor.multiFactorId.slice(0, 8)}...
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive border-destructive/30 hover:bg-destructive/10"
                            onClick={() => handleRemoveFactor(factor.multiFactorId)}
                            disabled={removingId === factor.multiFactorId}
                          >
                            {removingId === factor.multiFactorId ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                            )}
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                    {removeMFA.isError && (
                      <div className="flex items-center gap-2 text-sm text-destructive mt-2">
                        <AlertCircle className="h-4 w-4" />
                        Failed to remove authenticator: {removeMFA.error.message}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-5 w-5 text-warning" />
                      <span className="font-medium text-warning">MFA Not Configured</span>
                    </div>
                    <div className="bg-warning/10 border border-warning/20 rounded-md p-3 text-warning mb-4">
                      Add an authenticator app (Google Auth, Authy) for enhanced security on
                      critical transactions.
                    </div>
                  </div>
                )}

                {getMFAFactors.isError && (
                  <div className="flex items-center gap-2 text-sm text-destructive mt-2">
                    <AlertCircle className="h-4 w-4" />
                    Failed to load MFA settings: {getMFAFactors.error.message}
                  </div>
                )}

                {showSetup ? (
                  <MfaSetupInline
                    onComplete={() => {
                      setShowSetup(false);
                      loadFactors();
                    }}
                  />
                ) : (
                  <Button
                    variant={hasMfaConfigured ? "outline" : "destructive"}
                    size="lg"
                    className="mt-2"
                    onClick={() => setShowSetup(true)}
                  >
                    {hasMfaConfigured
                      ? "Add another authenticator"
                      : "Setup authenticator app MFA"}
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Card 4: Account recovery */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">
              Account recovery (via Alchemy Account Kit)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Export account credentials</p>
                  <p className="text-sm text-muted-foreground">
                    Export your account&apos;s private key or seed phrase for
                    backup. Store it securely offline.
                  </p>
                </div>
              </div>

              {showExport ? (
                <div className="border rounded-lg p-4 bg-muted/30">
                  {!isExported ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Click below to reveal your recovery credentials.
                        They will be displayed in a secure iframe.
                      </p>
                      <Button
                        variant="destructive"
                        onClick={() => exportAccount()}
                        disabled={isExporting}
                      >
                        {isExporting ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Download className="h-4 w-4 mr-2" />
                        )}
                        {isExporting ? "Exporting..." : "Reveal recovery credentials"}
                      </Button>
                      {exportError && (
                        <div className="flex items-center gap-2 text-sm text-destructive">
                          <AlertCircle className="h-4 w-4" />
                          {exportError.message}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-success">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          Credentials exported — copy and store securely
                        </span>
                      </div>
                    </div>
                  )}
                  <div id="export-account-iframe" className="mt-3">
                    <ExportAccountComponent
                      isExported={isExported}
                      className="w-full min-h-[200px]"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => setShowExport(false)}
                  >
                    Close
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setShowExport(true)}
                  disabled={!signer}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export recovery credentials
                </Button>
              )}

              {!signer && (
                <p className="text-xs text-muted-foreground">
                  Account export requires Alchemy authentication.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
