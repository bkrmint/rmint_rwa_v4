"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./sidebar-item";
import { SidebarSection } from "./sidebar-section";
import {
  LayoutDashboard,
  FileBarChart,
  FileText,
  DollarSign,
  PieChart,
  Coins,
  Banknote,
  BarChart3,
  Layers,
  User,
  CreditCard,
  Store,
  Settings,
} from "lucide-react";

type ChefSidebarRailProps = {
  className?: string;
};

export function ChefSidebarRail({ className }: ChefSidebarRailProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border shadow-md w-16",
        className
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-sidebar-border">
        <div className="text-xl font-bold tracking-tight">R</div>
      </div>

      <div className="flex-1 py-3 overflow-y-auto">
        <nav className="space-y-1 px-1">
          {/* Restaurant Context Selector - Collapsed */}
          <div className="mb-4 p-2 bg-sidebar-accent/10 rounded-md">
            <div className="flex justify-center">
              <Store className="h-5 w-5" />
            </div>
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

          <SidebarSection title="MY EQUITY">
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

          <SidebarSection title="OPERATIONS">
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
    </div>
  );
} 