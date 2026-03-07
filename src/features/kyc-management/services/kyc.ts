import { KYCFormData } from "@/features/kyc-management/types/schema";

type FetchFn = (url: string, options?: RequestInit) => Promise<Response>;

export async function submitKYC(
  data: KYCFormData,
  fetchFn: FetchFn = fetch,
) {
  const formData = new FormData();

  formData.append("firstName", data.firstName);
  formData.append("lastName", data.lastName);
  formData.append("email", data.email);
  formData.append("phone", data.phone);
  formData.append("ssn", data.ssn);
  formData.append("dob", data.dob);

  if (data.validatedAddress) {
    formData.append(
      "streetAddress",
      data.validatedAddress.formatted_address || ""
    );
    formData.append("city", data.validatedAddress.locality || "");
    formData.append(
      "state",
      data.validatedAddress.administrative_area_level_1 || ""
    );
    formData.append("zipCode", data.validatedAddress.postal_code || "");
    formData.append("country", data.validatedAddress.country || "US");
  }

  if (data.photoData) {
    formData.append("selfie", data.photoData);
  }

  if (data.driversLicense instanceof File) {
    formData.append("driversLicense", data.driversLicense);
  }

  if (data.utilityBill instanceof File) {
    formData.append("utilityBill", data.utilityBill);
  }

  const response = await fetchFn("/api/kyc/submit", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Failed to submit KYC");
  }

  return response.json();
}

export async function fetchKycStatus(fetchFn: FetchFn = fetch) {
  const response = await fetchFn("/api/kyc/status");
  if (!response.ok) {
    throw new Error("Failed to fetch KYC status");
  }

  return response.json();
}
