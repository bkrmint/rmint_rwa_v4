'use client';

import { useState, useRef } from 'react';
import { useForm, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IMaskInput } from 'react-imask';
import { cn } from '@/lib/utils';
import { AlertCircle, Camera, Upload } from 'lucide-react';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { kycFormSchema, KYCFormData } from '../types/schema';
import { useWebcam } from '../hooks/useWebcam';
import { submitKYC } from '../services/kyc';
import { toast } from 'sonner';

export default function KYCForm() {
  const [showCamera, setShowCamera] = useState(false);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const { videoRef, error: cameraError, startCamera, stopCamera, takePhoto } = useWebcam();
  const driversLicenseRef = useRef<HTMLInputElement>(null);
  const utilityBillRef = useRef<HTMLInputElement>(null);

  // Using a simplified user approach
  const user = { id: 'user-123' }; // Mock user ID for demo purposes

  const form = useForm<KYCFormData>({
    resolver: zodResolver(kycFormSchema),
  });

  const { handleSubmit, setValue } = form;

  const handleStartCamera = async () => {
    setShowCamera(true);
    await startCamera();
  };

  const handleTakePhoto = () => {
    const photo = takePhoto();
    if (photo) {
      setPhotoData(photo);
      stopCamera();
      setShowCamera(false);
      setValue('photoData', photo);
    } else {
      toast.error('Failed to capture photo. Please try again.');
    }
  };

  const handleRetakePhoto = () => {
    setPhotoData(null);
    setValue('photoData', '');
    handleStartCamera();
  };

  const handleFileUpload = (type: 'driversLicense' | 'utilityBill') => {
    const ref = type === 'driversLicense' ? driversLicenseRef : utilityBillRef;
    ref.current?.click();
  };

  const handleAddressChange = (
    field: string,
    value: string,
    form: UseFormReturn<KYCFormData>
  ) => {
    form.setValue('validatedAddress', {
      ...form.getValues('validatedAddress'),
      [field]: value
    });
  };

  const onSubmit = async (data: KYCFormData) => {
    try {
      if (!user?.id) {
        toast.error('Please sign in to submit KYC');
        return;
      }

      await submitKYC(data, user.id);
      toast.success('KYC information submitted successfully');
    } catch (error) {
      console.error('Error submitting KYC:', error);
      toast.error('Failed to submit KYC information');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">KYC Verification</h1>
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-left">
            <AlertCircle className="h-5 w-5" />
            <AlertDescription>
              <h2 className="text-lg font-semibold text-destructive mb-2 flex items-center gap-2">
                Important Information
              </h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• All fields marked with an asterisk (*) are required</li>
                <li>• Your information is encrypted and securely stored</li>
                <li>• Please ensure all documents are clear and legible</li>
                <li>• Documents must be less than 5MB in size</li>
              </ul>
            </AlertDescription>
          </Alert>
        </div>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle className="text-xl text-foreground">Personal Information</CardTitle>
                <CardDescription>Please provide your personal details for verification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* First Name */}
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          First Name *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your first name"
                            className=""
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Last Name */}
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Last Name *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your last name"
                            className=""
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Email */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Email Address *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="email@example.com"
                            className=""
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Phone */}
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Phone Number *
                        </FormLabel>
                        <FormControl>
                          <IMaskInput
                            mask="+1-000-000-0000"
                            value={field.value}
                            unmask={false}
                            onAccept={(value) => field.onChange(value)}
                            className={cn(
                              "flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                              field.value ? "bg-primary/10 font-medium" : "bg-transparent"
                            )}
                            placeholder="+1-XXX-XXX-XXXX"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* SSN */}
                  <FormField
                    control={form.control}
                    name="ssn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Social Security Number *
                        </FormLabel>
                        <FormControl>
                          <IMaskInput
                            mask="000-00-0000"
                            value={field.value}
                            unmask={false}
                            onAccept={(value) => field.onChange(value)}
                            className={cn(
                              "flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                              field.value ? "bg-primary/10 font-medium" : "bg-transparent"
                            )}
                            placeholder="XXX-XX-XXXX"
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          Your SSN is encrypted and securely stored
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Date of Birth */}
                  <FormField
                    control={form.control}
                    name="dob"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Date of Birth *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            className=""
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Address Section */}
            <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle className="text-xl text-foreground">Address Information</CardTitle>
                <CardDescription>Provide your current residential address</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Street Address */}
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="validatedAddress.formatted_address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-foreground">
                            Street Address *
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter your full address"
                              className=""
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                handleAddressChange('formatted_address', e.target.value, form);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* City */}
                  <FormField
                    control={form.control}
                    name="validatedAddress.locality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          City *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="City"
                            className=""
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleAddressChange('locality', e.target.value, form);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* State */}
                  <FormField
                    control={form.control}
                    name="validatedAddress.administrative_area_level_1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          State *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="State"
                            className=""
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleAddressChange('administrative_area_level_1', e.target.value, form);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Zip Code */}
                  <FormField
                    control={form.control}
                    name="validatedAddress.postal_code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Zip Code *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Zip Code"
                            className=""
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleAddressChange('postal_code', e.target.value, form);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Country */}
                  <FormField
                    control={form.control}
                    name="validatedAddress.country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-foreground">
                          Country *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Country"
                            className=""
                            defaultValue="United States"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleAddressChange('country', e.target.value, form);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Identity Verification */}
            <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle className="text-xl text-foreground">Identity Verification</CardTitle>
                <CardDescription>Please provide photos of yourself and identification documents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  {/* Selfie Photo */}
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="photoData"
                      render={() => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-medium text-foreground">
                            Selfie Photo *
                          </FormLabel>
                          <FormControl>
                            <div className="w-full">
                              {showCamera ? (
                                <div className="flex flex-col items-center space-y-4 border rounded-md p-4">
                                  <div className="relative rounded-md overflow-hidden bg-black w-80 h-60">
                                    <video
                                      ref={videoRef}
                                      autoPlay
                                      playsInline
                                      className="absolute inset-0 w-full h-full object-cover"
                                    />
                                  </div>
                                  <Button 
                                    type="button" 
                                    onClick={handleTakePhoto}
                                    variant="default"
                                    className="flex items-center gap-2"
                                  >
                                    <Camera className="h-5 w-5" />
                                    Take Photo
                                  </Button>
                                </div>
                              ) : photoData ? (
                                <div className="flex flex-col items-center space-y-4 border rounded-md p-4">
                                  <div className="relative rounded-md overflow-hidden bg-black w-80 h-60">
                                    <Image
                                      src={photoData}
                                      alt="Your photo"
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                  <Button 
                                    type="button" 
                                    onClick={handleRetakePhoto}
                                    variant="secondary"
                                    className="flex items-center gap-2"
                                  >
                                    <Camera className="h-5 w-5" />
                                    Retake Photo
                                  </Button>
                                </div>
                              ) : (
                                <div 
                                  className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-accent/50 transition-colors"
                                  onClick={handleStartCamera}
                                >
                                  <Camera className="h-12 w-12 text-muted-foreground mb-4" />
                                  <div className="space-y-2">
                                    <h3 className="font-medium text-foreground">Take a Selfie</h3>
                                    <p className="text-sm text-muted-foreground">Click to activate your camera</p>
                                  </div>
                                  <Button type="button" variant="secondary" className="mt-4">
                                    Open Camera
                                  </Button>
                                </div>
                              )}

                              {cameraError && (
                                <p className="text-sm text-destructive mt-2">{cameraError}</p>
                              )}
                            </div>
                          </FormControl>
                          <FormDescription className="text-xs text-muted-foreground">
                            Please ensure your face is clearly visible and well-lit
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Driver's License */}
                    <FormField
                      control={form.control}
                      name="driversLicense"
                      render={() => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-medium text-foreground">
                            Driver&apos;s License *
                          </FormLabel>
                          <FormControl>
                            <div className="w-full">
                              <input
                                type="file"
                                className="hidden"
                                ref={driversLicenseRef}
                                accept="image/*,.pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setValue('driversLicense', file);
                                  }
                                }}
                              />
                              <div 
                                className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:bg-accent/50 transition-colors"
                                onClick={() => handleFileUpload('driversLicense')}
                              >
                                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                <div className="mt-2">
                                  <Button type="button" variant="secondary" className="w-40">
                                    Upload License
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </FormControl>
                          <FormDescription className="text-xs text-muted-foreground">
                            Accepted formats: JPG, PNG, PDF (max 5MB)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Utility Bill */}
                    <FormField
                      control={form.control}
                      name="utilityBill"
                      render={() => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-medium text-foreground">
                            Utility Bill *
                          </FormLabel>
                          <FormControl>
                            <div className="w-full">
                              <input
                                type="file"
                                className="hidden"
                                ref={utilityBillRef}
                                accept="image/*,.pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setValue('utilityBill', file);
                                  }
                                }}
                              />
                              <div 
                                className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:bg-accent/50 transition-colors"
                                onClick={() => handleFileUpload('utilityBill')}
                              >
                                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                <div className="mt-2">
                                  <Button type="button" variant="secondary" className="w-40">
                                    Upload Bill
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </FormControl>
                          <FormDescription className="text-xs text-muted-foreground">
                            Recent utility bill (not older than 3 months)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Alert variant="default" className="bg-muted/50 border-border text-sm text-muted-foreground">
                <h3 className="font-semibold mb-2">Important Notes:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>By submitting this form, you certify that all information provided is accurate and complete.</li>
                  <li>Your personal information is protected and will only be used for verification purposes.</li>
                  <li>Processing may take 1-2 business days. You will be notified via email once verified.</li>
                </ul>
              </Alert>

              <div className="flex justify-center">
                <Button type="submit" className="w-40">Submit KYC</Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
