"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy } from "lucide-react";
import { useState } from "react";

export default function MfaSetupModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [copied, setCopied] = useState(false);
  const setupKey = "ABCD EFGH IJKL MNOP";

  const handleCopy = () => {
    navigator.clipboard.writeText(setupKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl">Setup authenticator app (2FA)</DialogTitle>
          <DialogDescription>
            Add an extra layer of security to your RMINT smart account.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-8 py-2">
          {/* Step 1 */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center font-bold">1</span>
              <span className="font-semibold text-lg">Install an authenticator app</span>
            </div>
            <p className="text-sm text-muted-foreground ml-10">
              If you don't already have one, install an app like Google Authenticator, Authy, or similar on your mobile device.
            </p>
            <div className="flex gap-3 mt-3 ml-10">
              <Button variant="outline" className="bg-black text-white hover:bg-gray-900"><span role="img" aria-label="Apple"></span> App Store</Button>
              <Button variant="outline" className="bg-green-500 text-white hover:bg-green-600">Google Play</Button>
            </div>
          </div>
          {/* Step 2 */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center font-bold">2</span>
              <span className="font-semibold text-lg">Scan this QR code</span>
            </div>
            <p className="text-sm text-muted-foreground ml-10">Open your authenticator app and scan the QR code below.</p>
            <div className="flex flex-col items-center border border-dashed rounded-md p-6 my-4 bg-muted/30">
              {/* Hardcoded QR code placeholder */}
              <div className="bg-white p-2 rounded-md border mb-3">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=otpauth://totp/RMINT:demo@example.com?secret=ABCD1234EFGH5678&issuer=RMINT" alt="QR Code" className="w-32 h-32" />
              </div>
              <div className="w-full flex flex-col items-center">
                <span className="text-xs text-muted-foreground mb-1">Or, manually enter this setup key:</span>
                <div className="flex items-center gap-2 w-full">
                  <Input value={setupKey} readOnly className="font-mono text-base" />
                  <Button variant="ghost" size="icon" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  {copied && <span className="text-xs text-success">Copied!</span>}
                </div>
              </div>
            </div>
          </div>
          {/* Step 3 */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="flex-shrink-0 bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center font-bold">3</span>
              <span className="font-semibold text-lg">Verify your authenticator app</span>
            </div>
            <p className="text-sm text-muted-foreground ml-10">Enter the 6-digit code from your authenticator app to complete setup.</p>
            <div className="flex gap-2 ml-10 mt-2">
              <Input placeholder="123 456" className="w-32 text-center tracking-widest font-mono" maxLength={6} />
              <Button variant="default">Verify</Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 