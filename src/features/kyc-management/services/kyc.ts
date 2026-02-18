// KYC service for handling KYC data submission
import { KYCFormData } from "@/features/kyc-management/types/schema";

export async function submitKYC(data: KYCFormData, userId: string) {
  try {
    const formData = new FormData();
    
    // Add user ID
    formData.append('userId', userId);
    
    // Add all text fields
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'validatedAddress') {
        formData.append(key, JSON.stringify(value));
      } else if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    });

    const response = await fetch('/api/kyc', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to submit KYC');
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('KYC submission error:', error);
    throw error;
  }
}
