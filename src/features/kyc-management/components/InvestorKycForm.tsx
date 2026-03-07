"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { loadStripe } from "@stripe/stripe-js";
import {
  AlertCircle,
  Camera,
  CheckCircle,
  Clock,
  Info,
  Loader2,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { useForm } from "react-hook-form";
import { IMaskInput } from "react-imask";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useWebcam } from "../hooks/useWebcam";
import { fetchKycStatus, submitKYC } from "../services/kyc";
import type { KYCFormData } from "../types/schema";
import { kycFormSchema } from "../types/schema";

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

interface KycStatusData {
  hasSubmission: boolean;
  status: string;
  submission?: {
    id: string;
    status: string;
    submittedAt: string;
    reviewedAt: string | null;
    rejectionReason: string | null;
    onChainRegistered: boolean;
  };
  verification?: {
    providerStatus: string | null;
    createdAt: string;
    verifiedAt: string | null;
  } | null;
  documents?: Array<{
    id: string;
    documentType: string;
    status: string;
  }>;
}

function KycStatusBanner({
  kycStatus,
  onResubmit,
}: {
  kycStatus: KycStatusData;
  onResubmit: () => void;
}) {
  const submission = kycStatus.submission;
  if (!submission) return null;

  const isProcessing = kycStatus.verification?.providerStatus === "processing";

  const statusConfig: Record<
    string,
    { icon: React.ReactNode; color: string; title: string; description: string }
  > = {
    pending_review: {
      icon: isProcessing ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Clock className="h-5 w-5" />
      ),
      color: isProcessing
        ? "border-blue-500/30 bg-blue-500/5 text-blue-700 dark:text-blue-400"
        : "border-yellow-500/30 bg-yellow-500/5 text-yellow-700 dark:text-yellow-400",
      title: isProcessing ? "Verification in Progress" : "KYC Documents Submitted",
      description: isProcessing
        ? "Your identity verification has been submitted. We're reviewing your documents—this usually takes less than a minute."
        : `Submitted on ${new Date(submission.submittedAt).toLocaleDateString()}. Please complete identity verification below.`,
    },
    approved: {
      icon: <CheckCircle className="h-5 w-5" />,
      color: "border-green-500/30 bg-green-500/5 text-green-700 dark:text-green-400",
      title: "Identity Verified",
      description: submission.onChainRegistered
        ? "Your identity has been verified and registered on-chain. You are ready to invest."
        : "Your identity has been verified. You are ready to invest.",
    },
    rejected: {
      icon: <XCircle className="h-5 w-5" />,
      color: "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-400",
      title: "Verification Failed",
      description:
        submission.rejectionReason ||
        "Your submission was not approved. Please resubmit with correct information.",
    },
    resubmission_required: {
      icon: <AlertCircle className="h-5 w-5" />,
      color: "border-orange-500/30 bg-orange-500/5 text-orange-700 dark:text-orange-400",
      title: "Resubmission Required",
      description: submission.rejectionReason || "Please update and resubmit your KYC information.",
    },
  };

  const config = statusConfig[submission.status] || statusConfig.pending_review;

  return (
    <Card className={`border-2 ${config.color}`}>
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="mt-0.5">{config.icon}</div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{config.title}</h3>
            <p className="text-sm mt-1 opacity-80">{config.description}</p>
            {submission.reviewedAt && (
              <p className="text-xs mt-2 opacity-60">
                Reviewed on {new Date(submission.reviewedAt).toLocaleDateString()}
              </p>
            )}
            {(submission.status === "rejected" ||
              submission.status === "resubmission_required") && (
              <Button onClick={onResubmit} variant="outline" size="sm" className="mt-3">
                Resubmit KYC
              </Button>
            )}
          </div>
          <Badge variant="outline" className="shrink-0">
            {submission.status.replace(/_/g, " ")}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function VerificationInProgressCard() {
  return (
    <Card className="border-2 border-blue-500/30 bg-blue-500/5">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="h-16 w-16 rounded-full bg-blue-500/10 flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Verification in Progress</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md">
              Your identity verification has been submitted. We&apos;re reviewing your
              documents—this usually takes less than a minute. You&apos;ll see an update here once
              complete.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StripeVerificationCard({
  onVerify,
  verifying,
  stripeConfigured,
}: {
  onVerify: () => void;
  verifying: boolean;
  stripeConfigured: boolean;
}) {
  return (
    <Card className="border-2 border-primary/30 bg-primary/5">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Complete Identity Verification</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md">
              Your documents have been saved. Complete identity verification by verifying your
              government-issued ID and taking a live selfie through our secure verification partner.
            </p>
          </div>
          {!stripeConfigured && (
            <p className="text-sm text-amber-600 dark:text-amber-500">
              Stripe is not configured. Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env.local
            </p>
          )}
          <Button
            type="button"
            onClick={onVerify}
            disabled={verifying || !stripeConfigured}
            size="lg"
            className="mt-2"
          >
            {verifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Opening verification...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 mr-2" />
                Verify with Stripe
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            Stripe will verify your ID document authenticity and perform a liveness check.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InvestorKycForm() {
  const [showCamera, setShowCamera] = useState(false);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [kycStatus, setKycStatus] = useState<KycStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [driversLicenseFile, setDriversLicenseFile] = useState<File | null>(null);
  const [utilityBillFile, setUtilityBillFile] = useState<File | null>(null);
  const { videoRef, error: cameraError, startCamera, stopCamera, takePhoto } = useWebcam();
  const driversLicenseRef = useRef<HTMLInputElement>(null);
  const utilityBillRef = useRef<HTMLInputElement>(null);

  const { authFetch, alchemyEmail } = useAuth();

  const form = useForm<KYCFormData>({
    resolver: zodResolver(kycFormSchema),
    defaultValues: {
      validatedAddress: {
        street_number: "",
        route: "",
        locality: "",
        administrative_area_level_1: "",
        postal_code: "",
        country: "United States",
        formatted_address: "",
        place_id: "",
        lat: 0,
        lng: 0,
      },
    },
  });

  const { handleSubmit, setValue } = form;

  const onInvalid = (errors: Record<string, unknown>) => {
    const firstMessage = (obj: unknown): string | null => {
      if (
        obj &&
        typeof obj === "object" &&
        "message" in obj &&
        typeof (obj as { message: string }).message === "string"
      ) {
        return (obj as { message: string }).message;
      }
      if (obj && typeof obj === "object") {
        for (const v of Object.values(obj)) {
          const found = firstMessage(v);
          if (found) return found;
        }
      }
      return null;
    };
    const message = firstMessage(errors) ?? "Please fix the errors in the form";
    toast.error(message);
  };

  const loadKycStatus = useCallback(async () => {
    try {
      const status = await fetchKycStatus(authFetch);
      setKycStatus(status);

      if (
        !status.hasSubmission ||
        status.submission?.status === "rejected" ||
        status.submission?.status === "resubmission_required"
      ) {
        setShowForm(true);
      }
    } catch {
      setShowForm(true);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadKycStatus();
  }, [loadKycStatus]);

  useEffect(() => {
    if (kycStatus?.verification?.providerStatus !== "processing") return;
    const interval = setInterval(loadKycStatus, 5000);
    return () => clearInterval(interval);
  }, [kycStatus?.verification?.providerStatus, loadKycStatus]);

  useEffect(() => {
    if (alchemyEmail) {
      form.setValue("email", alchemyEmail);
    }
  }, [alchemyEmail, form]);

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
      setValue("photoData", photo);
    } else {
      toast.error("Failed to capture photo. Please try again.");
    }
  };

  const handleRetakePhoto = () => {
    setPhotoData(null);
    setValue("photoData", "");
    handleStartCamera();
  };

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const handleFileUpload = (type: "driversLicense" | "utilityBill") => {
    const ref = type === "driversLicense" ? driversLicenseRef : utilityBillRef;
    ref.current?.click();
  };

  const handleFileSelected = (type: "driversLicense" | "utilityBill", file: File | null) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`${file.name} exceeds the 5MB limit. Please choose a smaller file.`);
      return;
    }
    if (type === "driversLicense") {
      setDriversLicenseFile(file);
      setValue("driversLicense", file);
    } else {
      setUtilityBillFile(file);
      setValue("utilityBill", file);
    }
  };

  const handleAddressChange = (
    field: string,
    value: string,
    formRef: UseFormReturn<KYCFormData>,
  ) => {
    formRef.setValue("validatedAddress", {
      ...formRef.getValues("validatedAddress"),
      [field]: value,
    });
  };

  const onSubmit = async (data: KYCFormData) => {
    setSubmitting(true);
    try {
      await submitKYC(data, authFetch);
      toast.success("KYC documents saved successfully. Please complete identity verification.");

      const status = await fetchKycStatus(authFetch);
      setKycStatus(status);
      setShowForm(false);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to submit KYC information";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStripeVerification = async () => {
    if (!stripePromise) {
      toast.error("Stripe is not configured. Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in .env.local");
      return;
    }

    setVerifying(true);
    try {
      const response = await authFetch("/api/kyc/create-verification-session", {
        method: "POST",
      });

      if (!response.ok) {
        let errMsg = "Failed to create verification session";
        try {
          const err = await response.json();
          errMsg = err.error || errMsg;
        } catch {
          errMsg = response.status === 401 ? "Please log in to continue" : errMsg;
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      const clientSecret = data?.clientSecret;
      if (!clientSecret) {
        throw new Error("No verification session received from server");
      }

      const stripe = await stripePromise;
      if (!stripe) {
        throw new Error("Failed to load Stripe");
      }

      const { error } = await stripe.verifyIdentity(clientSecret);

      if (error) {
        if (error.code === "session_cancelled") {
          toast.info("Verification cancelled. You can retry when ready.");
        } else {
          toast.error(error.message || "Verification failed. Please try again.");
        }
      } else {
        toast.success(
          "Verification submitted. We're reviewing your identity—this usually takes less than a minute.",
        );
        await loadKycStatus();
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to start verification";
      toast.error(message);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-8 space-y-6">
        <Skeleton className="h-8 w-48 mx-auto" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const isApproved = kycStatus?.submission?.status === "approved";
  const isPendingReview = kycStatus?.submission?.status === "pending_review";
  const isVerificationProcessing = kycStatus?.verification?.providerStatus === "processing";

  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Investor Identity Verification
          </h1>
          <p className="text-muted-foreground">
            Complete your KYC to unlock investment capabilities
          </p>
        </div>

        {kycStatus?.hasSubmission && kycStatus.submission && (
          <KycStatusBanner kycStatus={kycStatus} onResubmit={() => setShowForm(true)} />
        )}

        {isPendingReview && !showForm && isVerificationProcessing && <VerificationInProgressCard />}
        {isPendingReview && !showForm && !isVerificationProcessing && (
          <StripeVerificationCard
            onVerify={handleStripeVerification}
            verifying={verifying}
            stripeConfigured={!!stripePromise}
          />
        )}

        {isApproved && !showForm && (
          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-2">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <h3 className="text-lg font-semibold">Identity Verified</h3>
                <p className="text-sm text-muted-foreground">
                  Your identity has been verified. You can now proceed to link a bank account and
                  start investing.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {showForm && (
          <>
            <Alert className="bg-blue-500/5 border-blue-500/20 text-left">
              <Info className="h-5 w-5 text-blue-500" />
              <AlertDescription>
                <h2 className="text-sm font-semibold text-foreground mb-1">
                  SEC Compliance Notice
                </h2>
                <p className="text-xs text-muted-foreground">
                  RMINT collects and retains identity documents in compliance with SEC regulations
                  and applicable securities laws. Your data is encrypted and securely stored.
                  Documents must be clear, legible, and under 5MB.
                </p>
              </AlertDescription>
            </Alert>

            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-8">
                <Card className="shadow-sm border-border">
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">Personal Information</CardTitle>
                    <CardDescription>
                      Please provide your personal details for verification
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              First Name *
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your first name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              Last Name *
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your last name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              Email Address *
                            </FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="email@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                                  "flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm",
                                  field.value ? "bg-primary/10 font-medium" : "bg-transparent",
                                )}
                                placeholder="+1-XXX-XXX-XXXX"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                                  "flex h-9 w-full rounded-md border border-input px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm",
                                  field.value ? "bg-primary/10 font-medium" : "bg-transparent",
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
                      <FormField
                        control={form.control}
                        name="dob"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-foreground">
                              Date of Birth *
                            </FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-border">
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">Address Information</CardTitle>
                    <CardDescription>Provide your current residential address</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    handleAddressChange("formatted_address", e.target.value, form);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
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
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleAddressChange("locality", e.target.value, form);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleAddressChange(
                                    "administrative_area_level_1",
                                    e.target.value,
                                    form,
                                  );
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleAddressChange("postal_code", e.target.value, form);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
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
                                defaultValue="United States"
                                {...field}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleAddressChange("country", e.target.value, form);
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

                <Card className="shadow-sm border-border">
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">Identity Documents</CardTitle>
                    <CardDescription>
                      Upload identification documents and take a selfie for verification
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-8">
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
                                        >
                                          <track kind="captions" />
                                        </video>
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
                                    <button
                                      type="button"
                                      className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-accent/50 transition-colors w-full"
                                      onClick={handleStartCamera}
                                    >
                                      <Camera className="h-12 w-12 text-muted-foreground mb-4" />
                                      <div className="space-y-2">
                                        <h3 className="font-medium text-foreground">
                                          Take a Selfie
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                          Click to activate your camera
                                        </p>
                                      </div>
                                      <span className="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium bg-secondary text-secondary-foreground px-4 py-2">
                                        Open Camera
                                      </span>
                                    </button>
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
                                    onChange={(e) =>
                                      handleFileSelected(
                                        "driversLicense",
                                        e.target.files?.[0] || null,
                                      )
                                    }
                                  />
                                  {driversLicenseFile ? (
                                    <div className="flex items-center gap-3 border rounded-lg p-4 bg-success/5 border-success/20">
                                      <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                          {driversLicenseFile.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {(driversLicenseFile.size / 1024).toFixed(1)} KB
                                        </p>
                                      </div>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleFileUpload("driversLicense")}
                                      >
                                        Change
                                      </Button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:bg-accent/50 transition-colors w-full"
                                      onClick={() => handleFileUpload("driversLicense")}
                                    >
                                      <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                      <div className="mt-2">
                                        <span className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-secondary text-secondary-foreground px-4 py-2 w-40">
                                          Upload License
                                        </span>
                                      </div>
                                    </button>
                                  )}
                                </div>
                              </FormControl>
                              <FormDescription className="text-xs text-muted-foreground">
                                Accepted formats: JPG, PNG, PDF (max 5MB)
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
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
                                    onChange={(e) =>
                                      handleFileSelected("utilityBill", e.target.files?.[0] || null)
                                    }
                                  />
                                  {utilityBillFile ? (
                                    <div className="flex items-center gap-3 border rounded-lg p-4 bg-success/5 border-success/20">
                                      <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                          {utilityBillFile.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {(utilityBillFile.size / 1024).toFixed(1)} KB
                                        </p>
                                      </div>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleFileUpload("utilityBill")}
                                      >
                                        Change
                                      </Button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:bg-accent/50 transition-colors w-full"
                                      onClick={() => handleFileUpload("utilityBill")}
                                    >
                                      <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                      <div className="mt-2">
                                        <span className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-secondary text-secondary-foreground px-4 py-2 w-40">
                                          Upload Bill
                                        </span>
                                      </div>
                                    </button>
                                  )}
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
                  <Alert
                    variant="default"
                    className="bg-muted/50 border-border text-sm text-muted-foreground"
                  >
                    <h3 className="font-semibold mb-2">Important Notes:</h3>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>
                        By submitting this form, you certify that all information provided is
                        accurate and complete.
                      </li>
                      <li>
                        Your data is processed in accordance with our privacy policy and applicable
                        securities regulations.
                      </li>
                      <li>
                        After saving, you will be asked to complete identity verification through
                        our secure partner.
                      </li>
                    </ul>
                  </Alert>

                  <div className="flex flex-col items-center gap-2">
                    <Button type="submit" className="w-56" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Saving documents...
                        </>
                      ) : (
                        "Save & Continue to Verification"
                      )}
                    </Button>
                    {submitting && (
                      <p className="text-xs text-muted-foreground animate-pulse">
                        Uploading your documents securely. Please do not close this page.
                      </p>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </>
        )}
      </div>
    </div>
  );
}
