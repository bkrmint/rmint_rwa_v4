"use client";

import {
  BarChart3,
  Building2,
  DollarSign,
  FileText,
  History,
  Layers,
  LayoutDashboard,
  LineChart,
  LogOut,
  PieChart,
  Settings,
  User,
  Wallet,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { SidebarSection } from "./sidebar-section";

type InvestorSidebarProps = {
  className?: string;
  collapsed?: boolean;
};

export function InvestorSidebar({ className, collapsed = false }: InvestorSidebarProps) {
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
              RMINT INVESTOR
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 py-3 overflow-y-auto">
        <nav className={cn("space-y-1", collapsed ? "px-1" : "px-2")}>
          {/* Portfolio Context Selector */}
          <div className="mb-4 p-3 bg-sidebar-accent/10 rounded-md">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Current Portfolio:</span>
              <button
                type="button"
                className="text-xs text-sidebar-primary hover:text-sidebar-primary/80 font-medium"
                onClick={() => console.log("Switch portfolio")}
              >
                Switch
              </button>
            </div>
            <div className="mt-1 text-base font-bold">Main Portfolio</div>
          </div>

          <SidebarItem
            href="/investor/dashboard"
            icon={<LayoutDashboard className="h-5 w-5" />}
            isActive={pathname === "/investor/dashboard"}
            title="Portfolio Dashboard"
          />

          <SidebarSection title="INVESTMENTS">
            <SidebarItem
              href="/investor/opportunities"
              icon={<Building2 className="h-5 w-5" />}
              isActive={pathname === "/investor/opportunities"}
              title="Investment Opportunities"
            />
            <SidebarItem
              href="/investor/portfolio"
              icon={<PieChart className="h-5 w-5" />}
              isActive={pathname === "/investor/portfolio"}
              title="My Portfolio"
            />
            <SidebarItem
              href="/investor/returns"
              icon={<LineChart className="h-5 w-5" />}
              isActive={pathname === "/investor/returns"}
              title="Returns & Performance"
            />
          </SidebarSection>

          <SidebarSection title="FINANCIALS">
            <SidebarItem
              href="/investor/transactions"
              icon={<History className="h-5 w-5" />}
              isActive={pathname === "/investor/transactions"}
              title="Transaction History"
            />
            <SidebarItem
              href="/investor/dividends"
              icon={<DollarSign className="h-5 w-5" />}
              isActive={pathname === "/investor/dividends"}
              title="Dividends"
            />
            <SidebarItem
              href="/investor/tax-documents"
              icon={<FileText className="h-5 w-5" />}
              isActive={pathname === "/investor/tax-documents"}
              title="Tax Documents"
            />
          </SidebarSection>

          <SidebarSection title="ANALYTICS">
            <SidebarItem
              href="/investor/market-insights"
              icon={<BarChart3 className="h-5 w-5" />}
              isActive={pathname === "/investor/market-insights"}
              title="Market Insights"
            />
            <SidebarItem
              href="/investor/portfolio-analysis"
              icon={<Layers className="h-5 w-5" />}
              isActive={pathname === "/investor/portfolio-analysis"}
              title="Portfolio Analysis"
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
              title="My Profile & KYC"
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
              icon={<Wallet className="h-5 w-5" />}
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

          <SidebarSection title="GENERAL">
            <SidebarItem
              href="/investor/switch-portfolio"
              icon={<Building2 className="h-5 w-5" />}
              isActive={pathname === "/investor/switch-portfolio"}
              title="Switch Portfolio View"
            />
            <SidebarItem
              href="/investor/settings"
              icon={<Settings className="h-5 w-5" />}
              isActive={pathname === "/investor/settings"}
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
