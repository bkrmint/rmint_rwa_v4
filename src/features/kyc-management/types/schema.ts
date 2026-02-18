import { z } from 'zod';

export const kycFormSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^\+1-\d{3}-\d{3}-\d{4}$/, 'Phone number must be in format: +1-XXX-XXX-XXXX'),
  ssn: z.string().regex(/^\d{3}-\d{2}-\d{4}$/, 'SSN must be in format: XXX-XX-XXXX'),
  dob: z.string().min(1, 'Date of birth is required'),
  photoData: z.union([z.string(), z.instanceof(File)]).nullable(),
  driversLicense: z.instanceof(File).nullable(),
  utilityBill: z.instanceof(File).nullable(),
  validatedAddress: z.object({
    street_number: z.string(),
    route: z.string(),
    locality: z.string(),
    administrative_area_level_1: z.string(),
    postal_code: z.string(),
    country: z.string(),
    formatted_address: z.string(),
    place_id: z.string(),
    lat: z.number(),
    lng: z.number(),
  }),
});

export type KYCFormData = z.infer<typeof kycFormSchema>;
