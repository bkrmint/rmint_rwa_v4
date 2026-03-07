"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  DollarSign,
  Receipt,
  CreditCard,
  BarChart3,
  Users,
  ArrowLeft,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "financials", label: "Financials", icon: DollarSign },
  { href: "sales", label: "Sales", icon: Receipt },
  { href: "expenses", label: "Expenses", icon: CreditCard },
  { href: "analytics", label: "Analytics", icon: BarChart3 },
  { href: "investors", label: "Investors", icon: Users },
] as const;

export default function RestaurantHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const restaurantId = (params?.restaurantId as string) ?? "";

  if (!restaurantId) return <>{children}</>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/admin/restaurants/portfolio"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
      </div>

      <nav className="flex flex-wrap gap-1 border-b pb-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const fullHref = `/admin/restaurants/${restaurantId}/${href}`;
          const isActive =
            pathname === fullHref ||
            (href !== "overview" && pathname?.startsWith(fullHref));
          return (
            <Link
              key={href}
              href={fullHref}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
