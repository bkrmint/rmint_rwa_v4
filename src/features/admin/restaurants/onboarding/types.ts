export interface RestaurantTokenizationData {
  restaurantName: string;
  restaurantAddress: string;
  restaurantOwner: string;
  ownerWalletAddress: string;
  tokenSymbol: string;
  tokenName: string;
  initialSupply: number;
  description: string;
  coverImageUrl?: string;
  tokenizationGoal?: number;
  // Additional fields as needed
}

export interface TokenizationWizardState {
  currentStep: number;
  data: RestaurantTokenizationData;
  isSubmitting: boolean;
  error: string | null;
}

export type TokenizationStepAction = 
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SET_STEP'; payload: number }
  | { type: 'UPDATE_DATA'; payload: Partial<RestaurantTokenizationData> }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; payload: string };
