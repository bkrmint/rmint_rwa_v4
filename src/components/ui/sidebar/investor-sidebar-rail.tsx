"use client";

import React from 'react';
import { SidebarItem } from './sidebar-item';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

// Import icons relevant to the Investor role for the rail view
import {
  LayoutDashboard,
  Building2,
  PieChart,
  LineChart,
  History,
  DollarSign,
  FileText,
  BarChart3,
  Layers,
  User,
  Wallet,
  Settings,
} from 'lucide-react';

interface InvestorSidebarRailProps {
  className?: string;
  onLogout?: () => void;
}

export function InvestorSidebarRail({ className, onLogout }: InvestorSidebarRailProps) {
  const investorRailItems = [
    // Dashboard
    { icon: <LayoutDashboard className="h-5 w-5" />, href: '/investor/dashboard', title: 'Portfolio Dashboard' },
    
    // Investments
    { icon: <Building2 className="h-5 w-5" />, href: '/investor/opportunities', title: 'Investment Opportunities' },
    { icon: <PieChart className="h-5 w-5" />, href: '/investor/portfolio', title: 'My Portfolio' },
    { icon: <LineChart className="h-5 w-5" />, href: '/investor/returns', title: 'Returns & Performance' },
    
    // Financials
    { icon: <History className="h-5 w-5" />, href: '/investor/transactions', title: 'Transaction History' },
    { icon: <DollarSign className="h-5 w-5" />, href: '/investor/dividends', title: 'Dividends' },
    { icon: <FileText className="h-5 w-5" />, href: '/investor/tax-documents', title: 'Tax Documents' },
    
    // Analytics
    { icon: <BarChart3 className="h-5 w-5" />, href: '/investor/market-insights', title: 'Market Insights' },
    { icon: <Layers className="h-5 w-5" />, href: '/investor/portfolio-analysis', title: 'Portfolio Analysis' },
    
    // My Account
    { icon: <User className="h-5 w-5" />, href: '/investor/profile', title: 'My Profile & KYC' },
    { icon: <Wallet className="h-5 w-5" />, href: '/investor/wallet', title: 'My On-Chain Wallet' },
    
    // General
    { icon: <Building2 className="h-5 w-5" />, href: '/investor/switch-portfolio', title: 'Switch Portfolio' },
    { icon: <Settings className="h-5 w-5" />, href: '/investor/settings', title: 'Settings' },
  ];

  return (
    <div className={cn(
      "h-full w-16 flex flex-col bg-sidebar border-r border-sidebar-border shadow-md",
      className
    )}>
      <div className="h-16 flex items-center justify-center border-b border-sidebar-border">
        <div className="text-xl font-bold">R</div>
      </div>
      
      <div className="flex-1 py-3 overflow-y-auto">
        <nav className="px-1 space-y-1">
          {investorRailItems.map((item, index) => (
            <SidebarItem
              key={index}
              href={item.href}
              icon={item.icon}
              title={item.title}
              // isActive should be handled by the parent layout that uses this rail
              collapsed={true} // Rail items are always collapsed
            />
          ))}
        </nav>
      </div>

      {onLogout && (
        <div className="border-t border-sidebar-border p-2">
          <div className="flex items-center justify-center">
            <button 
              onClick={onLogout}
              className="flex items-center justify-center p-2 rounded-md hover:bg-sidebar-primary/10 text-sidebar-foreground transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
} 