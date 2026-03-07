'use client';

import { useState, useEffect, useCallback } from 'react';
import { useCopilotReadable, useCopilotAction } from '@copilotkit/react-core';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

const profileFormSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name must be 50 characters or fewer")
    .optional()
    .or(z.literal("")),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name must be 50 characters or fewer")
    .optional()
    .or(z.literal("")),
  phoneNumber: z
    .string()
    .regex(/^$|^\+?[\d\s\-()]{7,20}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  notifyInvestments: z.boolean(),
  notifyDividends: z.boolean(),
  notifyNewsletter: z.boolean(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

interface UserData {
  id: string;
  walletAddress: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string;
  kycStatus: string;
  userStatus: string;
  notifyInvestments: boolean;
  notifyDividends: boolean;
  notifyNewsletter: boolean;
  createdAt: string;
}

export default function UserProfile() {
  const { walletAddress: _address, authFetch, alchemyEmail } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      notifyInvestments: true,
      notifyDividends: true,
      notifyNewsletter: false,
    },
  });

  const fetchProfile = useCallback(async () => {
    try {
      const res = await authFetch('/api/auth/me');
      if (!res.ok) {
        setLoading(false);
        return;
      }

      const data = await res.json();
      const user = data.user;
      setUserData(user);

      form.reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phone || '',
        notifyInvestments: user.notifyInvestments ?? true,
        notifyDividends: user.notifyDividends ?? true,
        notifyNewsletter: user.notifyNewsletter ?? false,
      });
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [authFetch, form]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useCopilotReadable({
    description: "Investor profile information including name, email, phone, role, KYC verification status, and notification preferences.",
    value: userData ? {
      name: [userData.firstName, userData.lastName].filter(Boolean).join(' ') || 'Not set',
      email: userData.email,
      phone: userData.phone || 'Not set',
      role: userData.role,
      kycStatus: userData.kycStatus,
      userStatus: userData.userStatus,
      joinedAt: userData.createdAt,
      notifications: {
        investments: userData.notifyInvestments,
        dividends: userData.notifyDividends,
        newsletter: userData.notifyNewsletter,
      },
    } : null,
  }, [userData]);

  useCopilotAction({
    name: "navigateToKYC",
    description: "Navigate the user to the KYC verification page to complete identity verification.",
    handler: () => {
      const basePath = userData?.role === "chef" ? "/chef" : "/investor";
      window.location.href = `${basePath}/profile/kyc`;
      return "Navigating to the KYC verification page.";
    },
  });

  useCopilotAction({
    name: "saveNotificationPreferences",
    description: "Save the user's current notification preferences (investment alerts, dividend notifications, newsletter).",
    handler: () => {
      handleSavePreferences();
      return "Saving notification preferences.";
    },
  });

  const saveProfile = async (data: Partial<ProfileFormData>) => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (data.firstName !== undefined) body.firstName = data.firstName;
      if (data.lastName !== undefined) body.lastName = data.lastName;
      if (data.phoneNumber !== undefined) body.phone = data.phoneNumber;
      if (data.notifyInvestments !== undefined) body.notifyInvestments = data.notifyInvestments;
      if (data.notifyDividends !== undefined) body.notifyDividends = data.notifyDividends;
      if (data.notifyNewsletter !== undefined) body.notifyNewsletter = data.notifyNewsletter;

      const res = await authFetch('/api/users/me/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Update failed');
      }

      const result = await res.json();
      setUserData(result.user);
      toast.success('Profile updated');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveName = () => {
    const values = form.getValues();
    saveProfile({ firstName: values.firstName, lastName: values.lastName });
    setIsEditingName(false);
  };

  const handleSavePhone = () => {
    const values = form.getValues();
    saveProfile({ phoneNumber: values.phoneNumber });
    setIsEditingPhone(false);
  };

  const handleSavePreferences = () => {
    const values = form.getValues();
    saveProfile({
      notifyInvestments: values.notifyInvestments,
      notifyDividends: values.notifyDividends,
      notifyNewsletter: values.notifyNewsletter,
    });
  };

  const displayName = userData
    ? [userData.firstName, userData.lastName].filter(Boolean).join(' ') || 'Not set'
    : '';

  const displayEmail = userData?.email || alchemyEmail || 'Not set';

  const displayRole = userData?.role
    ? userData.role.charAt(0).toUpperCase() + userData.role.slice(1)
    : '';

  const displayJoined = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : '';

  const loginType = alchemyEmail ? 'Email + Passkey / Social Login' : 'Passkey';

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My profile information</h1>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Personal details</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Name:</p>
                    {isEditingName ? (
                      <div className="mt-1 space-y-2">
                        <div className="flex gap-2">
                          <FormField
                            control={form.control}
                            name="firstName"
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input {...field} className="w-full" placeholder="First name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="lastName"
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input {...field} className="w-full" placeholder="Last name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleSaveName} size="sm" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                          </Button>
                          <Button onClick={() => setIsEditingName(false)} size="sm" variant="ghost">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="font-medium">{displayName}</p>
                    )}
                  </div>
                  {!isEditingName && (
                    <Button onClick={() => setIsEditingName(true)} variant="outline" size="sm" className="h-8">
                      Edit
                    </Button>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Registered Email:</p>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{displayEmail}</p>
                      <span className="text-xs text-muted-foreground">(Login ID)</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Phone Number:</p>
                    {isEditingPhone ? (
                      <div className="mt-1 space-y-2">
                        <FormField
                          control={form.control}
                          name="phoneNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input {...field} className="w-56" placeholder="e.g. +1 123-456-7890" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleSavePhone} size="sm" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                          </Button>
                          <Button onClick={() => setIsEditingPhone(false)} size="sm" variant="ghost">
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="font-medium">{userData?.phone || 'Not set'}</p>
                    )}
                  </div>
                  {!isEditingPhone && (
                    <Button onClick={() => setIsEditingPhone(true)} variant="outline" size="sm" className="h-8">
                      Edit
                    </Button>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">RMINT user role:</p>
                  <Badge variant="secondary" className="mt-1">
                    {displayRole}
                  </Badge>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">KYC status:</p>
                  <Badge
                    variant="secondary"
                    className={`mt-1 ${
                      userData?.kycStatus === "approved"
                        ? "bg-success/10 text-success border-success/20"
                        : userData?.kycStatus === "none"
                          ? "bg-muted text-muted-foreground"
                          : "bg-warning/10 text-warning border-warning/20"
                    }`}
                  >
                    {userData?.kycStatus === "none"
                      ? "Not submitted"
                      : (userData?.kycStatus || "Unknown")}
                  </Badge>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Joined RMINT:</p>
                  <p className="font-medium">{displayJoined}</p>
                </div>
              </div>
            </Form>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Communication preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="notifyInvestments"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Email about new Investment Opportunities
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notifyDividends"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Notify of Dividend/Interest Payouts
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notifyNewsletter"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Platform newsletters
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <Button onClick={handleSavePreferences} className="mt-2" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save Preferences
                </Button>
              </div>
            </Form>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Primary login method (Managed via Alchemy Account Kit):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Login Type:</p>
                <p className="font-medium">{loginType}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Your authentication is managed by Alchemy Account Kit. You can add passkeys or
                manage signing devices from the Wallet Signers page.
              </p>
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => {
                  const basePath = userData?.role === 'chef' ? '/chef' : '/investor';
                  window.location.href = `${basePath}/wallet/signers`;
                }}
              >
                Manage Signers & Security
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
