"use client";

import {
  Banknote,
  BarChart3,
  Coins,
  CreditCard,
  DollarSign,
  FileBarChart,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  PieChart,
  Settings,
  Store,
  User,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { SidebarSection } from "./sidebar-section";

type ChefSidebarProps = {
  className?: string;
  collapsed?: boolean;
};

export function ChefSidebar({ className, collapsed = false }: ChefSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleLogout = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    router.push("/auth/logout");
  };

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
            <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
              RMINT CHEF
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 py-3 overflow-y-auto">
        <nav className={cn("space-y-1", collapsed ? "px-1" : "px-2")}>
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
        </nav>
      </div>

      {/* Logout Button */}
      <div className="border-t border-sidebar-border p-4">
        <Button
          onClick={handleLogout}
          variant="ghost"
          disabled={isNavigating}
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
