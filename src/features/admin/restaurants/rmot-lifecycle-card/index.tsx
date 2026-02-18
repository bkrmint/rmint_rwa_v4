"use client";

import RmotLifecycleCard from "./RmotLifecycleCard";
import { RmotLifecycleData } from "./types";

export default function RmotLifecyclePage() {
  // This is sample data - in a real implementation, this would come from an API
  const sampleData: RmotLifecycleData = {
    rmotSymbol: "RMOT-SNG",
    contractAddress: "0x123456789abcdef123456789abcdef123456789a",
    restaurantName: "Sunset Grill",
    onChainId: "90210-03-SGLLC",
    currentStage: "Token Sale Configuration",
    lastSignificantEvent: "Initial RMOT Supply Minted",
    phases: [
      {
        id: "phase-1",
        title: "Phase 1: Setup & initialization",
        stages: [
          {
            name: "Tokenization Plan",
            status: "completed",
            date: "May 25, 2025",
          },
          {
            name: "Core Contracts Deployed",
            status: "completed",
            date: "May 30, 2025",
          },
          {
            name: "Mint Initial Supply",
            status: "completed",
            date: "Jun 1, 2025",
          },
          {
            name: "Allocations from Treasury",
            status: "pending",
          },
        ],
        actionButtonText: "Manage phase 1 tasks",
      },
      {
        id: "phase-2",
        title: "Phase 2: Go-to-market & early operations",
        stages: [
          {
            name: "Token Sale Configuration",
            status: "in-progress",
          },
          {
            name: "Token Sale Active",
            status: "pending",
          },
          {
            name: "Operational (Pre B/E)",
            status: "pending",
          },
          {
            name: "Break-Even Achieved",
            status: "pending",
          },
        ],
        actionButtonText: "Manage phase 2 tasks",
      },
      {
        id: "phase-3",
        title: "Phase 3: Mature operations & disbursements",
        stages: [
          {
            name: "Operational (Post B/E)",
            status: "pending",
          },
          {
            name: "Regulatory Lock-up Expired",
            status: "pending",
          },
          {
            name: "Dividends Active",
            status: "pending",
          },
          {
            name: "DEX Listing (Optional)",
            status: "pending",
          },
          {
            name: "Collateral Eligible",
            status: "pending",
          },
        ],
        actionButtonText: "Manage phase 3 tasks",
      },
      {
        id: "phase-4",
        title: "Phase 4: End of life / dissolution",
        stages: [
          {
            name: "Acquired / Closed",
            status: "pending",
          },
          {
            name: "Final Payout Processed",
            status: "pending",
          },
          {
            name: "Contract Deprecated",
            status: "pending",
          },
        ],
        actionButtonText: "Manage phase 4 tasks",
      },
    ],
    focusStatus: {
      phase: "Phase 2: Go-to-market",
      stage: "Token Sale Configuration",
      details: [
        "Configuring token sale parameters for Sunset Grill RMOT offering",
        "Setting price, minimum/maximum investment limits, and sale duration",
        "Preparing whitelist and KYC requirements"
      ],
    },
    recommendedActions: [
      {
        title: "Complete Token Sale Configuration",
        description: "Set final price, investor limits, and sale dates",
      },
      {
        title: "Verify Treasury Safe Multisig",
        description: "Confirm all signers have tested their access",
      },
      {
        title: "Schedule Marketing Announcements",
        description: "Coordinate with restaurant for sale announcement",
      },
    ],
    lastUpdated: "June 1, 2025, 10:00 AM",
  };

  const handleRefresh = async () => {
    // In a real implementation, this would fetch updated data from an API
    console.log("Refreshing data for contract:", sampleData.contractAddress);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        console.log("Data refreshed!");
        resolve();
      }, 1500);
    });
  };

  return (
    <div className="container mx-auto py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">RMOT lifecycle management</h1>
        <p className="text-muted-foreground">
          Manage and track the lifecycle of restaurant tokens
        </p>
      </div>
      
      <RmotLifecycleCard data={sampleData} onRefresh={handleRefresh} />
    </div>
  );
}

// Export the individual components and types for use elsewhere
export * from "./types";
export { default as RmotLifecycleCard } from "./RmotLifecycleCard";
export { default as CardHeader_RmotLifecycle } from "./components/CardHeader_RmotLifecycle";
export { default as LifecycleProgressDisplay } from "./components/LifecycleProgressDisplay";
export { default as CurrentFocusAndNextActions } from "./components/CurrentFocusAndNextActions";
export { default as PrimaryTabs_RmotLifecycle } from "./components/PrimaryTabs_RmotLifecycle";
