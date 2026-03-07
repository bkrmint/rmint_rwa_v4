"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useSmartAccountClient } from "@account-kit/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TrendingUp,
  ChefHat,
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Wallet,
  Loader2,
} from "lucide-react";

type Step = "welcome" | "role" | "profile" | "complete";

const ROLE_DASHBOARDS: Record<string, string> = {
  investor: "/investor/profile/details",
  chef: "/chef/profile/details",
  admin: "/admin/restaurants/portfolio",
};

export default function OnboardingPage() {
  const router = useRouter();
  const user = useUser();
  const { address } = useSmartAccountClient({});

  const [step, setStep] = useState<Step>("welcome");
  const [selectedRole, setSelectedRole] = useState<"investor" | "chef" | "admin" | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email) setEmail(user.email);
  }, [user]);

  // If not authenticated, redirect to login
  useEffect(() => {
    if (!user && !address) {
      const timer = setTimeout(() => {
        if (!user && !address) router.push("/auth/login");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [user, address, router]);

  const handleSubmit = async () => {
    if (!address || !selectedRole) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: address,
          role: selectedRole,
          email: email || user?.email,
          fullName,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setStep("complete");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const goToDashboard = () => {
    if (selectedRole) {
      router.push(ROLE_DASHBOARDS[selectedRole] || "/");
    }
  };

  if (!user || !address) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your account...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-muted-foreground mb-2">
            <span className={step === "welcome" ? "text-primary font-medium" : ""}>Welcome</span>
            <span className={step === "role" ? "text-primary font-medium" : ""}>Role</span>
            <span className={step === "profile" ? "text-primary font-medium" : ""}>Profile</span>
            <span className={step === "complete" ? "text-primary font-medium" : ""}>Done</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{
                width:
                  step === "welcome" ? "25%" :
                  step === "role" ? "50%" :
                  step === "profile" ? "75%" : "100%",
              }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
          {/* Step 1: Welcome */}
          {step === "welcome" && (
            <div className="space-y-6">
              <div className="text-center">
                <span className="text-3xl font-bold text-primary">RMINT</span>
                <h1 className="text-2xl font-bold mt-4">Welcome to RMINT</h1>
                <p className="text-muted-foreground mt-2">
                  The tokenized restaurant investment platform
                </p>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                <Wallet className="h-5 w-5 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">Wallet Connected</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Let's set up your account in a few quick steps.
              </p>

              <Button onClick={() => setStep("role")} className="w-full" size="lg">
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Step 2: Role Selection */}
          {step === "role" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Choose Your Role</h1>
                <p className="text-muted-foreground mt-2">
                  How would you like to use RMINT?
                </p>
              </div>

              <div className="grid gap-4">
                <button
                  onClick={() => setSelectedRole("investor")}
                  className={`p-5 rounded-lg border-2 text-left transition-all ${
                    selectedRole === "investor"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Investor</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Browse restaurant offerings, invest in tokenized equity,
                        and earn dividends from restaurant revenue.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedRole("chef")}
                  className={`p-5 rounded-lg border-2 text-left transition-all ${
                    selectedRole === "chef"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <ChefHat className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Chef / Restaurant Owner</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Tokenize your restaurant, manage equity distribution,
                        and access vesting schedules.
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedRole("admin")}
                  className={`p-5 rounded-lg border-2 text-left transition-all ${
                    selectedRole === "admin"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Shield className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Admin / Platform Operator</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Manage restaurants, approve KYC, deploy contracts,
                        and oversee platform operations.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex gap-3">
                <Button onClick={() => setStep("welcome")} variant="outline" className="flex-1">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button
                  onClick={() => setStep("profile")}
                  className="flex-1"
                  disabled={!selectedRole}
                >
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Profile */}
          {step === "profile" && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Your Profile</h1>
                <p className="text-muted-foreground mt-2">
                  Tell us a bit about yourself
                </p>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {user?.email && (
                    <p className="text-xs text-muted-foreground">
                      Pre-filled from your login
                    </p>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-muted/50 border border-border text-sm">
                  <p className="font-medium">
                    Role: <span className="text-primary capitalize">{selectedRole}</span>
                  </p>
                  <p className="text-muted-foreground text-xs mt-1">
                    KYC verification will be required before you can invest or manage tokens.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={() => setStep("role")} variant="outline" className="flex-1">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      Complete Setup <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Complete */}
          {step === "complete" && (
            <div className="space-y-6 text-center">
              <div className="flex justify-center">
                <div className="p-3 rounded-full bg-green-500/10">
                  <CheckCircle className="h-12 w-12 text-green-500" />
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-bold">You're All Set!</h1>
                <p className="text-muted-foreground mt-2">
                  Your account has been created as{" "}
                  <span className="font-medium text-primary capitalize">{selectedRole}</span>.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm text-left space-y-2">
                <p className="font-medium">What's next?</p>
                {selectedRole === "investor" ? (
                  <ul className="space-y-1 text-muted-foreground">
                    <li>- Browse available restaurant offerings</li>
                    <li>- Complete KYC verification to invest</li>
                    <li>- Purchase tokenized restaurant equity</li>
                  </ul>
                ) : selectedRole === "admin" ? (
                  <ul className="space-y-1 text-muted-foreground">
                    <li>- Manage restaurant portfolio and onboarding</li>
                    <li>- Review and approve KYC submissions</li>
                    <li>- Deploy and configure token contracts</li>
                  </ul>
                ) : (
                  <ul className="space-y-1 text-muted-foreground">
                    <li>- Set up your restaurant profile</li>
                    <li>- Complete verification requirements</li>
                    <li>- Begin the tokenization process</li>
                  </ul>
                )}
              </div>

              <Button onClick={goToDashboard} className="w-full" size="lg">
                Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
