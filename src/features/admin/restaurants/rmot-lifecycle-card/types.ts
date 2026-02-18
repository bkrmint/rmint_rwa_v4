export interface StageStatus {
  name: string;
  status: 'completed' | 'in-progress' | 'pending';
  date?: string;
}

export interface Phase {
  id: string;
  title: string;
  stages: StageStatus[];
  actionButtonText: string;
}

export interface FocusStatusItem {
  phase: string;
  stage: string;
  details: string[];
}

export interface RecommendedAction {
  title: string;
  description: string;
}

export interface RmotLifecycleData {
  rmotSymbol: string;
  contractAddress: string;
  restaurantName: string;
  onChainId: string;
  currentStage: string;
  lastSignificantEvent: string;
  phases: Phase[];
  focusStatus: FocusStatusItem;
  recommendedActions: RecommendedAction[];
  lastUpdated: string;
}

export type TabType = 'lifecycle-event-log' | 'on-chain-state' | 'defi-activity' | 'admin-controls';

export interface LifecycleEvent {
  date: string;
  time?: string;
  event: string;
  details: string;
  transaction: string;
  initiator: string;
}
