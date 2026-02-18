import { useReducer, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TokenizationWizardState, TokenizationStepAction, RestaurantTokenizationData } from '../types';

const initialData: RestaurantTokenizationData = {
  restaurantName: '',
  restaurantAddress: '',
  restaurantOwner: '',
  ownerWalletAddress: '',
  tokenSymbol: '',
  tokenName: '',
  initialSupply: 0,
  description: '',
};

const initialState: TokenizationWizardState = {
  currentStep: 1,
  data: initialData,
  isSubmitting: false,
  error: null,
};

function wizardReducer(state: TokenizationWizardState, action: TokenizationStepAction): TokenizationWizardState {
  switch (action.type) {
    case 'NEXT_STEP':
      return {
        ...state,
        currentStep: state.currentStep + 1,
      };
    case 'PREV_STEP':
      return {
        ...state,
        currentStep: Math.max(1, state.currentStep - 1),
      };
    case 'SET_STEP':
      return {
        ...state,
        currentStep: action.payload,
      };
    case 'UPDATE_DATA':
      return {
        ...state,
        data: {
          ...state.data,
          ...action.payload,
        },
      };
    case 'SUBMIT_START':
      return {
        ...state,
        isSubmitting: true,
        error: null,
      };
    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        isSubmitting: false,
      };
    case 'SUBMIT_ERROR':
      return {
        ...state,
        isSubmitting: false,
        error: action.payload,
      };
    default:
      return state;
  }
}

export const useQuickTokenizeWizard = () => {
  const [state, dispatch] = useReducer(wizardReducer, initialState);
  const router = useRouter();

  const nextStep = useCallback(() => {
    dispatch({ type: 'NEXT_STEP' });
  }, []);

  const prevStep = useCallback(() => {
    dispatch({ type: 'PREV_STEP' });
  }, []);

  const setStep = useCallback((step: number) => {
    dispatch({ type: 'SET_STEP', payload: step });
  }, []);

  const updateData = useCallback((data: Partial<RestaurantTokenizationData>) => {
    dispatch({ type: 'UPDATE_DATA', payload: data });
  }, []);

  const submitWizard = useCallback(async () => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      // Make API call to submit data
      const response = await fetch('/api/admin/restaurants/tokenize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(state.data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create tokenization');
      }

      const result = await response.json();
      dispatch({ type: 'SUBMIT_SUCCESS' });
      
      // Redirect to the newly created restaurant
      router.push(`/admin/restaurants/${result.restaurantId}`);
      return result;
    } catch (error) {
      dispatch({ 
        type: 'SUBMIT_ERROR', 
        payload: error instanceof Error ? error.message : 'An unknown error occurred'
      });
      throw error;
    }
  }, [state.data, router]);

  return {
    ...state,
    nextStep,
    prevStep,
    setStep,
    updateData,
    submitWizard,
  };
};

export default useQuickTokenizeWizard;
