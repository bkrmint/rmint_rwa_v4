'use client';

import { useState } from "react";
import { usePathname } from "next/navigation";
import { BreadcrumbProvider } from '@/components/ui/breadcrumb/breadcrumb-provider';
import { AppBreadcrumb } from '@/components/ui/breadcrumb/breadcrumb';
import { SidebarToggle } from '@/components/ui/sidebar/sidebar-toggle';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils';

import { Sidebar } from '@/components/ui/sidebar/sidebar'; // Admin Sidebar
import { SidebarRail } from '@/components/ui/sidebar/sidebar-rail'; // Admin Sidebar Rail
import { ChefSidebar } from '@/components/ui/sidebar/chef-sidebar';
import { ChefSidebarRail } from '@/components/ui/sidebar/chef-sidebar-rail';
import { InvestorSidebar } from '@/components/ui/sidebar/investor-sidebar';
import { InvestorSidebarRail } from '@/components/ui/sidebar/investor-sidebar-rail';

import {
  LayoutDashboard,
  Store,
  Users,
  FileCheck,
  DollarSign,
  FileText,
  Settings,
  BarChart3,
  BrainCircuit,
} from "lucide-react"; // Import necessary icons for adminRailItems

type UserRole =
  | "admin"
  | "investor"
  | "chef"
  | "compliance"
  | "legal"
  | "auditor"
  | "ai"
  | "restaurant";

export function LayoutClient({ children, userRole }: { children: React.ReactNode; userRole?: UserRole }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const pathname = usePathname();
  const isAuthRoute = pathname?.startsWith('/auth');
  
  // Ensure role is lowercase and log it
  const normalizedRole = userRole?.toLowerCase() as UserRole | undefined;
  console.log('LayoutClient - Original role:', userRole, 'Normalized role:', normalizedRole, 'Pathname:', pathname);
  
  const toggleSidebar = () => {
    setSidebarExpanded(!sidebarExpanded);
  };

  // For auth routes, render children directly without main app layout
  if (isAuthRoute) {
    return <div>{children}</div>;
  }

  // Define a type for the sidebar mapping object to include all UserRole types
  type SidebarMap = { [key in UserRole]?: React.ReactNode };

  // Define adminRailItems here, consistent with Admin Sidebar's general sections
  const adminRailItems = [
    { icon: <LayoutDashboard className="h-5 w-5" />, href: '/admin', title: 'Dashboard' },
    { icon: <Store className="h-5 w-5" />, href: '/admin/restaurants/portfolio', title: 'Restaurants' },
    { icon: <Users className="h-5 w-5" />, href: '/admin/team/members', title: 'Team' },
    { icon: <FileCheck className="h-5 w-5" />, href: '/admin/profile/kyc', title: 'KYC' },
    { icon: <DollarSign className="h-5 w-5" />, href: '/admin/finance/treasury', title: 'Finance' },
    { icon: <FileText className="h-5 w-5" />, href: '/admin/legal/contracts', title: 'Legal' },
    { icon: <Settings className="h-5 w-5" />, href: '/admin/settings/general', title: 'Settings' },
    { icon: <BarChart3 className="h-5 w-5" />, href: '/admin/auditing', title: 'Auditing' },
    { icon: <BrainCircuit className="h-5 w-5" />, href: '/admin/ai', title: 'AI Engine' },
  ];

  // For non-auth routes, render with main app layout frame
  return (
    <BreadcrumbProvider>
      <div className="relative flex min-h-screen flex-col">
        {/* Fixed background that spans the full width */}
        <div className="fixed inset-0 bg-background -z-10"></div>
        
        {/* Center the entire application with proper z-index */}
        <div className="flex justify-center w-full h-screen">
          {/* Fixed width container with position relative to contain sidebars */}
          <div className="relative flex w-full max-w-screen-xl h-full shadow-sm bg-background">
            {/* Sidebar Container */}
            <div className={cn(
              "flex-shrink-0 h-full transition-all duration-300",
              sidebarExpanded ? "w-64" : "w-16"
            )}>
              {sidebarExpanded ? (
                // Expanded Sidebar
                (() => {
                  console.log('Rendering expanded sidebar for normalized role:', normalizedRole);
                  const sidebarMap: SidebarMap = {
                    "chef": <ChefSidebar className="h-full transition-all duration-300" />,
                    "investor": <InvestorSidebar className="h-full transition-all duration-300" />,
                    "admin": <Sidebar className="h-full transition-all duration-300" initialRole="admin" />,
                    "compliance": <Sidebar className="h-full transition-all duration-300" initialRole="compliance" />,
                    "legal": <Sidebar className="h-full transition-all duration-300" initialRole="legal" />,
                    "auditor": <Sidebar className="h-full transition-all duration-300" initialRole="auditor" />,
                    "ai": <Sidebar className="h-full transition-all duration-300" initialRole="ai" />,
                    "restaurant": <Sidebar className="h-full transition-all duration-300" initialRole="restaurant" />,
                  };
                  const selectedSidebar = sidebarMap[normalizedRole as UserRole];
                  console.log('Selected sidebar for role:', normalizedRole, 'Found:', !!selectedSidebar, 'Sidebar type:', selectedSidebar?.type?.name);
                  
                  // If no sidebar is found, log an error and use the appropriate sidebar based on the path
                  if (!selectedSidebar) {
                    console.error('No sidebar found for role:', normalizedRole);
                    // If we're in an investor path, use the investor sidebar
                    if (pathname?.startsWith('/investor')) {
                      console.log('Using investor sidebar based on path');
                      return <InvestorSidebar className="h-full transition-all duration-300" />;
                    }
                    // Default to admin sidebar for other cases
                    console.log('Defaulting to admin sidebar');
                    return <Sidebar className="h-full transition-all duration-300" initialRole="admin" />;
                  }
                  
                  return selectedSidebar;
                })()
              ) : (
                // Collapsed Sidebar (Rail)
                (() => {
                  console.log('Rendering collapsed sidebar for normalized role:', normalizedRole);
                  const railMap: SidebarMap = {
                    "chef": <ChefSidebarRail className="h-full transition-all duration-300" />,
                    "investor": <InvestorSidebarRail className="h-full transition-all duration-300" />,
                    "admin": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                    "compliance": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                    "legal": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                    "auditor": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                    "ai": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                    "restaurant": <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />,
                  };
                  const selectedRail = railMap[normalizedRole as UserRole];
                  console.log('Selected rail for role:', normalizedRole, 'Found:', !!selectedRail, 'Rail type:', selectedRail?.type?.name);
                  
                  // If no rail is found, log an error and use the appropriate rail based on the path
                  if (!selectedRail) {
                    console.error('No rail found for role:', normalizedRole);
                    // If we're in an investor path, use the investor rail
                    if (pathname?.startsWith('/investor')) {
                      console.log('Using investor rail based on path');
                      return <InvestorSidebarRail className="h-full transition-all duration-300" />;
                    }
                    // Default to admin rail for other cases
                    console.log('Defaulting to admin rail');
                    return <SidebarRail className="h-full transition-all duration-300" items={adminRailItems} />;
                  }
                  
                  return selectedRail;
                })()
              )}
            </div>
            
            {/* Main Content - flex-grow to fill remaining space */}
            <div className="flex-grow flex flex-col overflow-auto transition-all duration-300">
              {/* Breadcrumb Header - Fixed at top */}
              <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center border-b border-sidebar-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="flex items-center gap-3 px-4">
                  <SidebarToggle onClick={toggleSidebar} />
                  <ThemeToggle />
                  <div className="h-5 w-px bg-sidebar-border mx-2"></div>
                  <AppBreadcrumb />
                </div>
              </header>
              
              {/* Page Content with padding-top to account for fixed header */}
              <main className="flex-1 px-6 overflow-y-auto">
                <div className="py-6">
                  {children}
                </div>
              </main>
            </div>
          </div>
        </div>
      </div>
    </BreadcrumbProvider>
  );
}
