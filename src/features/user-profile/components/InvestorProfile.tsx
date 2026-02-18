'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

import { Checkbox } from '@/components/ui/checkbox';

// Define schema for profile form
const profileFormSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
  emailNewInvestments: z.boolean(),
  notifyDividends: z.boolean(),
  platformNewsletters: z.boolean(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

// Mock user data
const mockUserData = {
  name: 'Investor Bob Smith',
  email: 'bob.smith@example.com',
  phoneNumber: '+1 555-987-6543',
  role: 'Investor',
  joinedDate: 'Feb 01, 2025',
  loginType: 'Email & Password / Google Social Login',
  emailNewInvestments: true,
  notifyDividends: true,
  platformNewsletters: false
};

export default function InvestorProfile() {
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: mockUserData.name,
      email: mockUserData.email,
      phoneNumber: mockUserData.phoneNumber,
      emailNewInvestments: mockUserData.emailNewInvestments,
      notifyDividends: mockUserData.notifyDividends,
      platformNewsletters: mockUserData.platformNewsletters,
    },
  });

  const { handleSubmit } = form;

  // In a real implementation, we would use the data parameter to update the profile
  const onSubmit = () => {
    // In a real implementation, this would make an API call to update the profile
    toast.success('Profile preferences saved!');
    setIsEditingPhone(false);
  };

  const handleEditName = () => {
    // In a real implementation, this would open a modal or navigate to a name edit page
    toast.info('Name editing would open a modal in production');
  };

  const handleEditPhone = () => {
    setIsEditingPhone(true);
  };

  const handleVerifyPhone = () => {
    // In a real implementation, this would trigger a verification process
    toast.info('Verification code sent to your phone');
  };
  
  const handleSavePreferences = () => {
    handleSubmit(onSubmit)();
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">My profile information</h1>

        {/* Personal Details Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Personal details</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Name:</p>
                    <p className="font-medium">{mockUserData.name}</p>
                  </div>
                  <Button 
                    onClick={handleEditName} 
                    variant="outline" 
                    size="sm"
                    className="h-8"
                  >
                    Edit
                  </Button>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Registered Email:</p>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{mockUserData.email}</p>
                      <span className="text-xs text-muted-foreground">(Login ID)</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Phone Number:</p>
                    {isEditingPhone ? (
                      <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="flex gap-2">
                                <Input 
                                  {...field} 
                                  className="w-48" 
                                  placeholder="e.g. +1 123-456-7890" 
                                />
                                <Button onClick={handleVerifyPhone} size="sm" variant="secondary">
                                  Verify
                                </Button>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    ) : (
                      <p className="font-medium">{mockUserData.phoneNumber}</p>
                    )}
                  </div>
                  {!isEditingPhone && (
                    <Button 
                      onClick={handleEditPhone} 
                      variant="outline" 
                      size="sm"
                      className="h-8"
                    >
                      Edit/Verify
                    </Button>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">RMINT user role:</p>
                  <p className="font-medium">{mockUserData.role}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Joined RMINT:</p>
                  <p className="font-medium">{mockUserData.joinedDate}</p>
                </div>
              </div>
            </Form>
          </CardContent>
        </Card>

        {/* Communication Preferences Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Communication preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="emailNewInvestments"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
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
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Notify of Dividend/Interest Payouts
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="platformNewsletters"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Platform newsletters
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <Button 
                  onClick={handleSavePreferences} 
                  className="mt-2"
                >
                  Save Preferences
                </Button>
              </div>
            </Form>
          </CardContent>
        </Card>

        {/* Primary Login Method Section */}
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl">Primary login method (Managed via Clerk/Privy):</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Login Type:</p>
                <p className="font-medium">{mockUserData.loginType}</p>
              </div>

              <Button 
                variant="outline" 
                className="flex items-center gap-2"
                onClick={() => toast.info('This would navigate to Clerk/Privy login settings')}
              >
                Manage Login & Security on Clerk/Privy
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
