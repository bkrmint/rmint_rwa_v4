"use client";

import { useState } from "react";
import { 
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, HelpCircle } from "lucide-react";
import { RmotLifecycleData, TabType } from "./types";

import CardHeader_RmotLifecycle from "./components/CardHeader_RmotLifecycle";
import LifecycleProgressDisplay from "./components/LifecycleProgressDisplay";
import CurrentFocusAndNextActions from "./components/CurrentFocusAndNextActions";
import PrimaryTabs_RmotLifecycle from "./components/PrimaryTabs_RmotLifecycle";
import LifecycleEventLogTab from "./components/tabs/LifecycleEventLogTab";
import OnChainStateTab from "./components/tabs/OnChainStateTab";
import DeFiActivityTab from "./components/tabs/DeFiActivityTab";
import AdminControlsTab from "./components/tabs/AdminControlsTab";

interface RmotLifecycleCardProps {
  data: RmotLifecycleData;
  onRefresh?: () => Promise<void>;
}

export default function RmotLifecycleCard({ 
  data,
  onRefresh = async () => {} 
}: RmotLifecycleCardProps) {
  const [activeTab, setActiveTab] = useState<TabType>("lifecycle-event-log");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleTabChange = (value: TabType) => {
    setActiveTab(value);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "lifecycle-event-log":
        return <LifecycleEventLogTab rmotContractAddress={data.contractAddress} />;
      case "on-chain-state":
        return <OnChainStateTab rmotContractAddress={data.contractAddress} />;
      case "defi-activity":
        return <DeFiActivityTab rmotContractAddress={data.contractAddress} />;
      case "admin-controls":
        return <AdminControlsTab rmotContractAddress={data.contractAddress} />;
      default:
        return <LifecycleEventLogTab rmotContractAddress={data.contractAddress} />;
    }
  };

  return (
    <Card className="w-full border border-border/50 shadow-lg">
      <CardHeader_RmotLifecycle 
        rmotSymbol={data.rmotSymbol}
        contractAddress={data.contractAddress}
        restaurantName={data.restaurantName}
        onChainId={data.onChainId}
        currentStage={data.currentStage}
        lastSignificantEvent={data.lastSignificantEvent}
      />
      
      <CardContent className="px-6 py-4 space-y-6">
        <div className="my-4">
          <h2 className="text-lg font-semibold mb-4">LIFECYCLE PROGRESS: {data.restaurantName} - {data.rmotSymbol}</h2>
          <LifecycleProgressDisplay phases={data.phases} />
        </div>
        
        <CurrentFocusAndNextActions 
          focusStatus={data.focusStatus}
          recommendedActions={data.recommendedActions}
        />
        
        <div className="pt-4 border-t border-border/30">
          <PrimaryTabs_RmotLifecycle 
            activeTab={activeTab} 
            onTabChange={handleTabChange} 
          />
          <div className="mt-4">
            {renderActiveTabContent()}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="px-6 py-4 border-t border-border/40 flex justify-between items-center">
        <span className="text-sm text-muted-foreground">
          Last updated: {data.lastUpdated}
        </span>
        <div className="flex items-center gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh Data
          </Button>
          <Button size="sm" variant="ghost">
            <HelpCircle className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
