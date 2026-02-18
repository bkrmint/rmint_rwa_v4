"use client";

import { TabType } from "../types";
import { cn } from "@/lib/utils";

interface PrimaryTabs_RmotLifecycleProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function PrimaryTabs_RmotLifecycle({
  activeTab,
  onTabChange,
}: PrimaryTabs_RmotLifecycleProps) {
  const tabs: { id: TabType; label: string }[] = [
    { id: "lifecycle-event-log", label: "Lifecycle event log" },
    { id: "on-chain-state", label: "On-chain state" },
    { id: "defi-activity", label: "DeFi activity" },
    { id: "admin-controls", label: "Admin controls" },
  ];

  return (
    <div className="flex border-b border-border/40">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "px-4 py-2 text-sm font-medium transition-colors",
            "hover:bg-muted/50",
            activeTab === tab.id
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
