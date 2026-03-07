"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  ChefHat,
  Shield,
  ShieldCheck,
  ShieldOff,
  LogOut,
  Loader2,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

const ROLES = [
  {
    role: "investor",
    label: "Investor",
    icon: TrendingUp,
    description: "Browse offerings, purchase tokens, view portfolio",
    dashboard: "/investor/profile/details",
    color: "border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/5",
    activeColor: "border-blue-500 bg-blue-500/10",
  },
  {
    role: "chef",
    label: "Chef / Restaurant Owner",
    icon: ChefHat,
    description: "Manage restaurant, claim vesting tokens, see revenue",
    dashboard: "/chef/profile/details",
    color: "border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/5",
    activeColor: "border-orange-500 bg-orange-500/10",
  },
  {
    role: "admin",
    label: "Admin",
    icon: Shield,
    description: "Manage restaurants, approve KYC, deploy contracts",
    dashboard: "/admin/profile/details",
    color: "border-purple-500/30 hover:border-purple-500 hover:bg-purple-500/5",
    activeColor: "border-purple-500 bg-purple-500/10",
  },
  {
    role: "compliance",
    label: "Compliance",
    icon: ShieldCheck,
    description: "Freeze accounts, view AML reports, manage identity registry",
    dashboard: "/admin/profile/details",
    color: "border-green-500/30 hover:border-green-500 hover:bg-green-500/5",
    activeColor: "border-green-500 bg-green-500/10",
  },
  {
    role: "godmode",
    label: "Godmode",
    icon: ShieldOff,
    description: "Full system access (super-admin)",
    dashboard: "/admin/profile/details",
    color: "border-red-500/30 hover:border-red-500 hover:bg-red-500/5",
    activeColor: "border-red-500 bg-red-500/10",
  },
] as const;

export default function TestAccountsPage() {
  const router = useRouter();
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const switchRole = async (role: string, dashboard: string) => {
    setLoading(role);
    setError(null);

    try {
      const res = await fetch("/api/dev/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setActiveRole(role);
      setLoading(null);

      // Full page navigation ensures cookies are sent and middleware sees them
      window.location.href = dashboard;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setLoading(null);
    }
  };

  const clearSession = async () => {
    setLoading("clear");
    try {
      await fetch("/api/dev/switch-role", { method: "DELETE" });
      setActiveRole(null);
      setLoading(null);
      router.push("/auth/login");
    } catch {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-600 text-xs font-medium mb-4">
            <AlertTriangle className="h-3 w-3" />
            DEV ONLY
          </div>
          <h1 className="text-3xl font-bold">Test Accounts</h1>
          <p className="text-muted-foreground mt-2">
            Switch between roles instantly. No extra email addresses needed.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm text-center">
            {error}
          </div>
        )}

        <div className="grid gap-3">
          {ROLES.map(({ role, label, icon: Icon, description, dashboard, color, activeColor }) => (
            <button
              key={role}
              onClick={() => switchRole(role, dashboard)}
              disabled={loading !== null}
              className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                activeRole === role ? activeColor : color
              } disabled:opacity-50`}
            >
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-muted/50">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{label}</h3>
                    {activeRole === role && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                </div>
                <div className="shrink-0">
                  {loading === role ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <span className="text-xs text-muted-foreground font-mono">{dashboard.split("/")[1]}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-border">
          <button
            onClick={clearSession}
            disabled={loading !== null}
            className="w-full p-3 rounded-lg border border-border hover:bg-muted/50 transition-all flex items-center justify-center gap-2 text-sm text-muted-foreground disabled:opacity-50"
          >
            {loading === "clear" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            Clear session and go to login
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          This page is only available in development mode.
        </p>
      </div>
    </div>
  );
}
