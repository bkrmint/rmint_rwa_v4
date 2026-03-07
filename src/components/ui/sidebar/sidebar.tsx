"use client";

// Import icons
import {
  ArrowLeft,
  ArrowRightLeft,
  Banknote,
  BarChart3,
  BrainCircuit,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Coins,
  CreditCard,
  DollarSign,
  FileBarChart,
  FileCheck,
  FileText,
  History,
  Key,
  Landmark,
  Layers,
  LayoutDashboard,
  LogOut,
  PieChart,
  PlusCircle,
  Receipt,
  Search,
  Settings,
  // Additional icons for restaurant hub
  Settings2,
  Shield,
  ShieldCheck,
  Store,
  Tags,
  TrendingUp,
  User,
  UserCheck,
  Users,
  Vault,
  Wallet,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { SidebarSection } from "./sidebar-section";

type UserRole =
  | "admin"
  | "investor"
  | "chef"
  | "compliance"
  | "legal"
  | "auditor"
  | "ai"
  | "restaurant";

type SidebarProps = {
  className?: string;
  user?: {
    name?: string;
  };
  onLogout?: () => void;
  initialRole?: UserRole;
  collapsed?: boolean;
};

export function Sidebar({
  className,
  user: _user,
  onLogout,
  initialRole = "admin",
  collapsed = false,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentRole, setCurrentRole] = useState<UserRole>(initialRole);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border shadow-md",
        collapsed ? "w-16" : "w-64",
        className,
      )}
    >
      <div
        className={cn(
          "h-16 flex items-center justify-between border-b border-sidebar-border",
          collapsed ? "px-2 justify-center" : "px-6",
        )}
      >
        <div className="relative">
          {collapsed ? (
            <div className="text-xl font-bold tracking-tight">R</div>
          ) : (
            <button
              type="button"
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2 text-xl font-bold tracking-tight"
            >
              RMINT {currentRole.toUpperCase()}
              {isRoleDropdownOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          )}

          {isRoleDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-card rounded-md shadow-lg z-10 py-1 border border-sidebar-border">
              <div className="px-3 py-2 text-xs font-semibold text-sidebar-foreground/70">
                GOD MODE
              </div>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "admin"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("admin");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Admin
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "investor"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("investor");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Investor
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "chef"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("chef");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Chef
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "restaurant"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("restaurant");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Restaurant
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "compliance"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("compliance");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Compliance
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "legal"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("legal");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Legal
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "auditor"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("auditor");
                  setIsRoleDropdownOpen(false);
                }}
              >
                Auditor
              </button>
              <button
                type="button"
                className={cn(
                  "w-full text-left px-4 py-2 text-sm",
                  currentRole === "ai"
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent/10",
                )}
                onClick={() => {
                  setCurrentRole("ai");
                  setIsRoleDropdownOpen(false);
                }}
              >
                AI Engine
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 py-3 overflow-y-auto">
        <nav className={cn("space-y-1", collapsed ? "px-1" : "px-2")}>
          {currentRole === "admin" && (
            <>
              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/admin"}
                title="Dashboard"
              />

              <SidebarSection title="RESTAURANTS">
                <SidebarItem
                  href="/admin/restaurants/portfolio"
                  icon={<Store className="h-5 w-5" />}
                  isActive={
                    pathname === "/admin/restaurants/portfolio" ||
                    (pathname.startsWith("/admin/restaurants/") &&
                      !pathname.startsWith("/admin/restaurants/onboard") &&
                      !pathname.startsWith("/admin/restaurants/benchmarks"))
                  }
                  title="Restaurant Portfolio"
                />
                <SidebarItem
                  href="/admin/restaurants/onboard"
                  icon={<PlusCircle className="h-5 w-5" />}
                  isActive={pathname.startsWith("/admin/restaurants/onboard")}
                  title="Onboard New Restaurant"
                />
                <SidebarItem
                  href="/admin/restaurants/benchmarks"
                  icon={<TrendingUp className="h-5 w-5" />}
                  isActive={pathname === "/admin/restaurants/benchmarks"}
                  title="Benchmarks"
                />
                <SidebarItem
                  href="/admin/distribution-queue"
                  icon={<Wallet className="h-5 w-5" />}
                  isActive={pathname === "/admin/distribution-queue"}
                  title="Distribution Queue"
                />
                <SidebarItem
                  href="/admin/rmint-revenue"
                  icon={<Receipt className="h-5 w-5" />}
                  isActive={pathname === "/admin/rmint-revenue"}
                  title="RMINT Revenue"
                />
              </SidebarSection>

              <SidebarSection title="USERS & COMPLIANCE">
                <SidebarItem
                  href="#"
                  icon={<Users className="h-5 w-5" />}
                  isActive={pathname === "/admin/investors"}
                  title="Investor Management"
                />
                <SidebarItem
                  href="#"
                  icon={<Users className="h-5 w-5" />}
                  isActive={pathname === "/admin/personnel"}
                  title="Personnel Management"
                />
                <SidebarItem
                  href="#"
                  icon={<FileCheck className="h-5 w-5" />}
                  isActive={pathname === "/admin/kyc-review"}
                  title="KYC Review Queue"
                />
                <SidebarItem
                  href="#"
                  icon={<Shield className="h-5 w-5" />}
                  isActive={pathname === "/admin/global-compliance"}
                  title="Global Compliance"
                />
              </SidebarSection>

              <SidebarSection title="RMUSD STABLECOIN">
                <SidebarItem
                  href="#"
                  icon={<DollarSign className="h-5 w-5" />}
                  isActive={pathname === "/admin/rmusd-overview"}
                  title="RMUSD Overview"
                />
                <SidebarItem
                  href="#"
                  icon={<Vault className="h-5 w-5" />}
                  isActive={pathname === "/admin/collateral-vault"}
                  title="Collateral Vault"
                />
                <SidebarItem
                  href="#"
                  icon={<BarChart3 className="h-5 w-5" />}
                  isActive={pathname === "/admin/price-oracles"}
                  title="Price Oracles"
                />
                <SidebarItem
                  href="#"
                  icon={<Shield className="h-5 w-5" />}
                  isActive={pathname === "/admin/stability-module"}
                  title="Stability Module"
                />
                <SidebarItem
                  href="#"
                  icon={<Landmark className="h-5 w-5" />}
                  isActive={pathname === "/admin/rmusd-staking"}
                  title="RMUSD Staking"
                />
              </SidebarSection>

              <SidebarSection title="INDEX FUNDS">
                <SidebarItem
                  href="#"
                  icon={<Layers className="h-5 w-5" />}
                  isActive={pathname === "/admin/rmix-management"}
                  title="RMIX Management"
                />
                <SidebarItem
                  href="#"
                  icon={<Layers className="h-5 w-5" />}
                  isActive={pathname === "/admin/rmdx-management"}
                  title="(Future) RMDX Management"
                />
              </SidebarSection>

              <SidebarSection title="SYSTEM">
                <SidebarItem
                  href="#"
                  icon={<Settings className="h-5 w-5" />}
                  isActive={pathname === "/admin/platform-settings"}
                  title="Platform Settings"
                />
                <SidebarItem
                  href="#"
                  icon={<FileText className="h-5 w-5" />}
                  isActive={pathname === "/admin/audit-logs"}
                  title="Audit Logs"
                />
                <SidebarItem
                  href="#"
                  icon={<User className="h-5 w-5" />}
                  isActive={pathname === "/admin/profile"}
                  title="My Profile"
                />
              </SidebarSection>
            </>
          )}

          {currentRole === "investor" && (
            <>
              <SidebarItem
                href="/investor"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/investor"}
                title="Dashboard"
              />

              <SidebarSection title="INVESTMENTS">
                <SidebarItem
                  href="/investor/browse"
                  icon={<Search className="h-5 w-5" />}
                  isActive={pathname === "/investor/browse"}
                  title="Browse Projects"
                />
                <SidebarItem
                  href="/investor/portfolio"
                  icon={<Briefcase className="h-5 w-5" />}
                  isActive={pathname === "/investor/portfolio"}
                  title="My Portfolio"
                />
                <SidebarItem
                  href="/investor/claims"
                  icon={<ClipboardCheck className="h-5 w-5" />}
                  isActive={pathname === "/investor/claims"}
                  title="Revenue Claims"
                />
                <SidebarItem
                  href="/investor/history"
                  icon={<History className="h-5 w-5" />}
                  isActive={pathname === "/investor/history"}
                  title="Investment History"
                />
              </SidebarSection>

              <SidebarSection title="MY ACCOUNT">
                <SidebarItem
                  href="/investor/profile"
                  icon={<User className="h-5 w-5" />}
                  isActive={
                    pathname === "/investor/profile" ||
                    pathname === "/investor/profile/details" ||
                    pathname === "/investor/profile/kyc"
                  }
                  title="My Off-chain Identity"
                  subItems={[
                    {
                      href: "/investor/profile/details",
                      title: "Profile Details",
                      isActive: pathname === "/investor/profile/details",
                    },
                    {
                      href: "/investor/profile/kyc",
                      title: "KYC Verification",
                      isActive: pathname === "/investor/profile/kyc",
                    },
                    {
                      href: "/investor/bank-transfer",
                      title: "Bank Transfer",
                      isActive: pathname === "/investor/bank-transfer",
                    },
                  ]}
                />
                <SidebarItem
                  href="/investor/wallet"
                  icon={<CreditCard className="h-5 w-5" />}
                  isActive={
                    pathname === "/investor/wallet" ||
                    pathname === "/investor/wallet/smart-account" ||
                    pathname === "/investor/wallet/signers" ||
                    pathname === "/investor/wallet/personal"
                  }
                  title="My On-Chain Wallet"
                  subItems={[
                    {
                      href: "/investor/wallet/smart-account",
                      title: "Smart Account",
                      isActive: pathname === "/investor/wallet/smart-account",
                    },
                    {
                      href: "/investor/wallet/signers",
                      title: "Signing Device",
                      isActive: pathname === "/investor/wallet/signers",
                    },
                    {
                      href: "/investor/wallet/personal",
                      title: "Personal Wallet",
                      isActive: pathname === "/investor/wallet/personal",
                    },
                  ]}
                />
              </SidebarSection>

              <SidebarSection title="RMUSD ACCOUNT">
                <SidebarItem
                  href="/investor/rmusd-account"
                  icon={<CreditCard className="h-5 w-5" />}
                  isActive={pathname === "/investor/rmusd-account"}
                  title="RMUSD Balance & History"
                />
                <SidebarItem
                  href="/investor/acquire-rmusd"
                  icon={<ArrowRightLeft className="h-5 w-5" />}
                  isActive={pathname === "/investor/acquire-rmusd"}
                  title="Exchange USD for RMUSD"
                />
                <SidebarItem
                  href="/investor/borrow-rmusd"
                  icon={<Banknote className="h-5 w-5" />}
                  isActive={pathname === "/investor/borrow-rmusd"}
                  title="Borrow RMUSD"
                />
                <SidebarItem
                  href="/investor/stake-rmusd"
                  icon={<Coins className="h-5 w-5" />}
                  isActive={pathname === "/investor/stake-rmusd"}
                  title="Stake RMUSD"
                />
              </SidebarSection>

              <SidebarItem
                href="/investor/settings"
                icon={<Settings className="h-5 w-5" />}
                isActive={pathname === "/investor/settings"}
                title="Settings"
              />
            </>
          )}

          {currentRole === "chef" && (
            <>
              {/* Restaurant Context Selector */}
              <div className="mb-4 p-3 bg-sidebar-accent/10 rounded-md">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Restaurant:</span>
                  <button
                    type="button"
                    className="text-xs text-sidebar-primary hover:text-sidebar-primary/80 font-medium"
                    onClick={() => console.log("Switch restaurant")}
                  >
                    Switch
                  </button>
                </div>
                <div className="mt-1 text-base font-bold">Pasta Palace NYC</div>
              </div>

              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/chef/dashboard"}
                title="Restaurant Dashboard"
              />

              <SidebarSection title="FINANCIALS">
                <SidebarItem
                  href="#"
                  icon={<FileBarChart className="h-5 w-5" />}
                  isActive={pathname === "/chef/report-financials"}
                  title="Report Financials"
                />
                <SidebarItem
                  href="#"
                  icon={<FileText className="h-5 w-5" />}
                  isActive={pathname === "/chef/past-reports"}
                  title="View Past Reports"
                />
                <SidebarItem
                  href="#"
                  icon={<DollarSign className="h-5 w-5" />}
                  isActive={pathname === "/chef/distribution-history"}
                  title="Distribution History"
                />
              </SidebarSection>

              <SidebarSection title="MY EQUITY (PASTA PALACE NYC)">
                <SidebarItem
                  href="#"
                  icon={<PieChart className="h-5 w-5" />}
                  isActive={pathname === "/chef/vesting-status"}
                  title="Vesting Status"
                />
                <SidebarItem
                  href="#"
                  icon={<Coins className="h-5 w-5" />}
                  isActive={pathname === "/chef/claim-rmots"}
                  title="Claim Vested RMOTs"
                />
                <SidebarItem
                  href="#"
                  icon={<Banknote className="h-5 w-5" />}
                  isActive={pathname === "/chef/claim-dividends"}
                  title="Claim Dividends"
                />
              </SidebarSection>

              <SidebarSection title="OPERATIONS (AI-POWERED)">
                <SidebarItem
                  href="#"
                  icon={<BarChart3 className="h-5 w-5" />}
                  isActive={pathname === "/chef/performance-insights"}
                  title="Performance Insights"
                />
                <SidebarItem
                  href="#"
                  icon={<Layers className="h-5 w-5" />}
                  isActive={pathname === "/chef/recommendations"}
                  title="Recommendations"
                />
              </SidebarSection>

              <SidebarSection title="MY ACCOUNT">
                <SidebarItem
                  href="/chef/profile"
                  icon={<User className="h-5 w-5" />}
                  isActive={
                    pathname === "/chef/profile" ||
                    pathname === "/chef/profile/details" ||
                    pathname === "/chef/profile/kyc"
                  }
                  title="My Profile & KYC"
                  subItems={[
                    {
                      href: "/chef/profile/details",
                      title: "Profile Details",
                      isActive: pathname === "/chef/profile/details",
                    },
                    {
                      href: "/chef/profile/kyc",
                      title: "KYC Verification",
                      isActive: pathname === "/chef/profile/kyc",
                    },
                    {
                      href: "/chef/bank-transfer",
                      title: "Bank Transfer",
                      isActive: pathname === "/chef/bank-transfer",
                    },
                  ]}
                />
                <SidebarItem
                  href="/chef/wallet"
                  icon={<CreditCard className="h-5 w-5" />}
                  isActive={
                    pathname === "/chef/wallet" ||
                    pathname === "/chef/wallet/smart-account" ||
                    pathname === "/chef/wallet/signers" ||
                    pathname === "/chef/wallet/personal"
                  }
                  title="My On-Chain Wallet"
                  subItems={[
                    {
                      href: "/chef/wallet/smart-account",
                      title: "Smart Account",
                      isActive: pathname === "/chef/wallet/smart-account",
                    },
                    {
                      href: "/chef/wallet/signers",
                      title: "Signing Device",
                      isActive: pathname === "/chef/wallet/signers",
                    },
                    {
                      href: "/chef/wallet/personal",
                      title: "Personal Wallet",
                      isActive: pathname === "/chef/wallet/personal",
                    },
                  ]}
                />
              </SidebarSection>

              <SidebarSection title="GENERAL">
                <SidebarItem
                  href="#"
                  icon={<Store className="h-5 w-5" />}
                  isActive={pathname === "/chef/switch-restaurant"}
                  title="Switch Restaurant View"
                />
                <SidebarItem
                  href="#"
                  icon={<Settings className="h-5 w-5" />}
                  isActive={pathname === "/chef/settings"}
                  title="Settings"
                />
              </SidebarSection>
            </>
          )}

          {currentRole === "ai" && (
            <>
              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/ai/dashboard"}
                title="Global AI Dashboard"
              />

              <SidebarSection title="RESTAURANT PORTFOLIO">
                <SidebarItem
                  href="#"
                  icon={<Store className="h-5 w-5" />}
                  isActive={pathname === "/ai/managed-restaurants"}
                  title="Managed Restaurants"
                />
              </SidebarSection>

              {/* Restaurant Context - Only shown when a restaurant is selected */}
              <div className="mb-4 mt-2 p-3 bg-sidebar-accent/10 rounded-md">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Selected Restaurant:</span>
                  <button
                    type="button"
                    className="text-xs text-sidebar-primary hover:text-sidebar-primary/80 font-medium"
                    onClick={() => console.log("Change restaurant")}
                  >
                    Change
                  </button>
                </div>
                <div className="mt-1 text-base font-bold">Pasta Palace NYC</div>
              </div>

              <SidebarSection title="PER-RESTAURANT DETAIL">
                <SidebarItem
                  href="#"
                  icon={<BarChart3 className="h-5 w-5" />}
                  isActive={pathname === "/ai/restaurant/operational-analytics"}
                  title="Operational Analytics"
                />
                <SidebarItem
                  href="#"
                  icon={<Shield className="h-5 w-5" />}
                  isActive={pathname === "/ai/restaurant/risk-management"}
                  title="Risk Management View"
                />
                <SidebarItem
                  href="#"
                  icon={<Settings className="h-5 w-5" />}
                  isActive={pathname === "/ai/restaurant/optimization-controls"}
                  title="Optimization Controls"
                />
                <SidebarItem
                  href="#"
                  icon={<FileCheck className="h-5 w-5" />}
                  isActive={pathname === "/ai/restaurant/data-oracle"}
                  title="Data Oracle Submissions"
                />
              </SidebarSection>

              <SidebarSection title="FINANCIALS & EQUITY">
                <SidebarItem
                  href="#"
                  icon={<Briefcase className="h-5 w-5" />}
                  isActive={pathname === "/ai/equity-holdings"}
                  title="AI Equity Holdings"
                />
                <SidebarItem
                  href="#"
                  icon={<Banknote className="h-5 w-5" />}
                  isActive={pathname === "/ai/dividend-claims"}
                  title="Dividend Claims"
                />
              </SidebarSection>

              <SidebarSection title="SYSTEM">
                <SidebarItem
                  href="#"
                  icon={<Layers className="h-5 w-5" />}
                  isActive={pathname === "/ai/model-management"}
                  title="AI Model Management"
                />
                <SidebarItem
                  href="#"
                  icon={<Key className="h-5 w-5" />}
                  isActive={pathname === "/ai/api-keys"}
                  title="API Keys & Integrations"
                />
                <SidebarItem
                  href="#"
                  icon={<User className="h-5 w-5" />}
                  isActive={pathname === "/ai/profile"}
                  title="My Profile"
                />
              </SidebarSection>
            </>
          )}

          {currentRole === "restaurant" && (
            <>
              {/* Restaurant Context Selector at the top */}
              <div className="mb-4 p-3 bg-sidebar-accent/10 rounded-md">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Restaurant:</span>
                  <button
                    type="button"
                    className="text-xs text-sidebar-primary hover:text-sidebar-primary/80 font-medium"
                    onClick={() => console.log("Switch restaurant")}
                  >
                    Switch
                  </button>
                </div>
                <div className="mt-1 text-base font-bold">Pasta Palace NYC</div>
              </div>

              <SidebarSection title="LIFECYCLE & CORE">
                <SidebarItem
                  href="/admin/restaurants/123/overview"
                  icon={<LayoutDashboard className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/overview")
                  }
                  title="Lifecycle Overview"
                />
                <SidebarItem
                  href="/admin/restaurants/123/rmot-settings"
                  icon={<Settings2 className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") &&
                    pathname?.includes("/rmot-settings")
                  }
                  title="RMOT Settings"
                />
                <SidebarItem
                  href="/admin/restaurants/123/treasury-safe"
                  icon={<ShieldCheck className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") &&
                    pathname?.includes("/treasury-safe")
                  }
                  title="Treasury Safe Mgmt"
                />
              </SidebarSection>

              <SidebarSection title="TOKEN OPERATIONS">
                <SidebarItem
                  href="/admin/restaurants/123/token-sales"
                  icon={<Tags className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/token-sales")
                  }
                  title="Token Sales"
                />
                <SidebarItem
                  href="/admin/restaurants/123/chef-vesting"
                  icon={<UserCheck className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/chef-vesting")
                  }
                  title="Chef Vesting"
                />
                <SidebarItem
                  href="/admin/restaurants/123/payouts"
                  icon={<Banknote className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/payouts")
                  }
                  title="Payouts & Financials"
                />
              </SidebarSection>

              <SidebarSection title="PERFORMANCE & DATA">
                <SidebarItem
                  href="/admin/restaurants/123/ai-performance"
                  icon={<BrainCircuit className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") &&
                    pathname?.includes("/ai-performance")
                  }
                  title="AI Performance"
                />
                <SidebarItem
                  href="/admin/restaurants/123/analytics"
                  icon={<BarChart3 className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/analytics")
                  }
                  title="Analytics & Reports"
                />
              </SidebarSection>

              <SidebarSection title="FINANCIALS">
                <SidebarItem
                  href="/admin/restaurants/123/financials"
                  icon={<FileBarChart className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/financials")
                  }
                  title="Financial Overview"
                />
                <SidebarItem
                  href="/admin/restaurants/123/sales"
                  icon={<DollarSign className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/sales")
                  }
                  title="Sales Log"
                />
                <SidebarItem
                  href="/admin/restaurants/123/expenses"
                  icon={<Receipt className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/expenses")
                  }
                  title="Expenses"
                />
                <SidebarItem
                  href="/admin/restaurants/123/investors"
                  icon={<Users className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/investors")
                  }
                  title="Investors"
                />
              </SidebarSection>

              <SidebarSection title="COMPLIANCE & SETTINGS">
                <SidebarItem
                  href="/admin/restaurants/123/compliance"
                  icon={<Shield className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") && pathname?.includes("/compliance")
                  }
                  title="Compliance (Local)"
                />
                <SidebarItem
                  href="/admin/restaurants/123/restaurant-settings"
                  icon={<Settings className="h-5 w-5" />}
                  isActive={
                    pathname?.includes("/admin/restaurants/") &&
                    pathname?.includes("/restaurant-settings")
                  }
                  title="Restaurant Settings"
                />
              </SidebarSection>

              {/* Global Admin Dashboard link at the bottom */}
              <div className="mt-6 border-t border-sidebar-border pt-4">
                <SidebarItem
                  href="/admin"
                  icon={<ArrowLeft className="h-5 w-5" />}
                  isActive={pathname === "/admin"}
                  title="Global Admin Dashboard"
                />
              </div>
            </>
          )}

          {currentRole === "compliance" && (
            <>
              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/compliance/dashboard"}
                title="Dashboard"
              />

              <SidebarSection title="KYC/AML">
                <SidebarItem
                  href="#"
                  icon={<ClipboardCheck className="h-5 w-5" />}
                  isActive={pathname === "/compliance/kyc-review-queue"}
                  title="KYC Review Queue"
                />
                <SidebarItem
                  href="#"
                  icon={<Search className="h-5 w-5" />}
                  isActive={pathname === "/compliance/search-kyc"}
                  title="Search Users/KYC"
                />
                <SidebarItem
                  href="#"
                  icon={<Settings className="h-5 w-5" />}
                  isActive={pathname === "/compliance/kyc-tiers"}
                  title="Manage KYC Tiers & Rules"
                />
              </SidebarSection>

              <SidebarSection title="MONITORING & REPORTING">
                <SidebarItem
                  href="#"
                  icon={<BarChart3 className="h-5 w-5" />}
                  isActive={pathname === "/compliance/transaction-monitoring"}
                  title="Transaction Monitoring"
                />
                <SidebarItem
                  href="#"
                  icon={<FileText className="h-5 w-5" />}
                  isActive={pathname === "/compliance/generate-reports"}
                  title="Generate Compliance Reports"
                />
                <SidebarItem
                  href="#"
                  icon={<History className="h-5 w-5" />}
                  isActive={pathname === "/compliance/audit-trails"}
                  title="Audit Trails"
                />
              </SidebarSection>

              <SidebarSection title="WHITELISTS">
                <SidebarItem
                  href="#"
                  icon={<FileCheck className="h-5 w-5" />}
                  isActive={pathname === "/compliance/global-whitelist"}
                  title="Global Whitelist/Blacklist"
                />
                <SidebarItem
                  href="#"
                  icon={<Store className="h-5 w-5" />}
                  isActive={pathname === "/compliance/restaurant-whitelists"}
                  title="Oversee Restaurant Sale Whitelists"
                />
              </SidebarSection>

              <SidebarSection title="REGULATORY">
                <SidebarItem
                  href="#"
                  icon={<FileBarChart className="h-5 w-5" />}
                  isActive={pathname === "/compliance/regulatory-updates"}
                  title="Regulatory Updates Log"
                />
                <SidebarItem
                  href="#"
                  icon={<Shield className="h-5 w-5" />}
                  isActive={pathname === "/compliance/platform-policies"}
                  title="Platform Policies"
                />
              </SidebarSection>

              <SidebarSection title="ACCOUNT">
                <SidebarItem
                  href="#"
                  icon={<User className="h-5 w-5" />}
                  isActive={pathname === "/compliance/profile"}
                  title="My Profile"
                />
              </SidebarSection>
            </>
          )}

          {currentRole === "legal" && (
            <>
              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/legal/dashboard"}
                title="Dashboard"
              />

              <SidebarSection title="DOCUMENTS & CONTRACTS">
                <SidebarItem
                  href="#"
                  icon={<FileText className="h-5 w-5" />}
                  isActive={pathname === "/legal/document-repository"}
                  title="Document Repository"
                />
                <SidebarItem
                  href="#"
                  icon={<ClipboardCheck className="h-5 w-5" />}
                  isActive={pathname === "/legal/contract-review"}
                  title="Contract Review Queue"
                />
                <SidebarItem
                  href="#"
                  icon={<FileBarChart className="h-5 w-5" />}
                  isActive={pathname === "/legal/regulatory-filings"}
                  title="Regulatory Filings Tracker"
                />
              </SidebarSection>

              <SidebarSection title="ACCOUNT">
                <SidebarItem
                  href="#"
                  icon={<User className="h-5 w-5" />}
                  isActive={pathname === "/legal/profile"}
                  title="My Profile"
                />
              </SidebarSection>
            </>
          )}

          {currentRole === "auditor" && (
            <>
              <SidebarItem
                href="#"
                icon={<LayoutDashboard className="h-5 w-5" />}
                isActive={pathname === "/auditor/dashboard"}
                title="Dashboard"
              />

              <SidebarSection title="FINANCIAL AUDIT">
                <SidebarItem
                  href="#"
                  icon={<FileBarChart className="h-5 w-5" />}
                  isActive={pathname === "/auditor/financial-reports"}
                  title="Access Financial Reports"
                />
                <SidebarItem
                  href="#"
                  icon={<ClipboardCheck className="h-5 w-5" />}
                  isActive={pathname === "/auditor/transaction-verification"}
                  title="Transaction Verification"
                />
                <SidebarItem
                  href="#"
                  icon={<History className="h-5 w-5" />}
                  isActive={pathname === "/auditor/audit-trail"}
                  title="Revenue/Distribution Audit Trail"
                />
                <SidebarItem
                  href="#"
                  icon={<Vault className="h-5 w-5" />}
                  isActive={pathname === "/auditor/collateral-vault"}
                  title="Collateral Vault Audit"
                />
              </SidebarSection>

              <SidebarSection title="REPORTING">
                <SidebarItem
                  href="#"
                  icon={<FileText className="h-5 w-5" />}
                  isActive={pathname === "/auditor/generate-reports"}
                  title="Generate Audit Reports"
                />
              </SidebarSection>

              <SidebarSection title="ACCOUNT">
                <SidebarItem
                  href="#"
                  icon={<User className="h-5 w-5" />}
                  isActive={pathname === "/auditor/profile"}
                  title="My Profile"
                />
              </SidebarSection>
            </>
          )}
        </nav>
      </div>

      <div className={cn("border-t border-sidebar-border", collapsed ? "p-2" : "p-4")}>
        <Button
          onClick={() => {
            if (isNavigating) return;
            setIsNavigating(true);
            if (onLogout) {
              onLogout();
            } else {
              router.push("/auth/logout");
            }
          }}
          disabled={isNavigating}
          variant="ghost"
          className={cn(
            "w-full border border-sidebar-border hover:bg-sidebar-accent/10 hover:text-sidebar-foreground",
            collapsed ? "px-2" : "px-4",
          )}
        >
          <LogOut className={cn("h-5 w-5", !collapsed && "mr-2")} />
          {!collapsed && "Logout"}
        </Button>
      </div>
    </div>
  );
}
