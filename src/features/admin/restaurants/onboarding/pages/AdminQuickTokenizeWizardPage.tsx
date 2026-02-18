"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NumericFormat } from 'react-number-format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Save, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Helper function to add suffix to day
const addSuffixToDay = (day: number): string => {
  if (day > 3 && day < 21) return `${day}th`;
  switch (day % 10) {
    case 1: return `${day}st`;
    case 2: return `${day}nd`;
    case 3: return `${day}rd`;
    default: return `${day}th`;
  }
};

// Custom Date Picker component
interface DatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
}

const DatePicker = ({ value, onChange }: DatePickerProps) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn("w-full pl-3 text-left font-normal", !value && "text-muted-foreground")}
        >
          {value ? `${format(value, "MMM")} ${addSuffixToDay(value.getDate())}, ${format(value, "yyyy")}` : <span>Select date</span>}
          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={onChange}
          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
          defaultMonth={new Date()}
          fromDate={new Date()}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

// Define form schema using zod
const tokenizationFormSchema = z.object({
  legalEntityName: z.string().min(3, { message: "Legal entity name is required" }),
  displayName: z.string().min(2, { message: "Display name is required" }),
  zipCode: z.string().min(5, { message: "Valid zip code is required" }),
  totalRmotSupply: z.string().min(1, { message: "Total supply is required" }),
  rmotSymbol: z.string().min(1, { message: "Token symbol is required" }),
  treasurySafe: z.string().min(1, { message: "Treasury safe address is required" }),
  operatorSafe: z.string().min(1, { message: "Operator safe address is required" }),
  restaurantLegalEntity: z.string().min(1, { message: "Restaurant legal entity is required" }),
  initialPrice: z.string().min(1, { message: "Initial price is required" }),
  tokenForSale: z.string().min(1, { message: "Tokens for sale amount is required" }),
  saleStartDate: z.date({ required_error: "Start date is required" }),
  saleEndDate: z.date({ required_error: "End date is required" }),
  minInvestment: z.string().optional(),
  maxInvestment: z.string().optional(),
  fundsRecipient: z.string().min(1, { message: "Funds recipient address is required" }),
  whitelisting: z.string()
});

type TokenizationFormValues = z.infer<typeof tokenizationFormSchema>;

export const AdminQuickTokenizeWizardPage: React.FC = () => {
  const router = useRouter();

  // Initialize form with react-hook-form and zod validation
  const form = useForm<TokenizationFormValues>({
    resolver: zodResolver(tokenizationFormSchema),
    defaultValues: {
      legalEntityName: "",
      displayName: "",
      zipCode: "",
      totalRmotSupply: "500000",
      rmotSymbol: "",
      treasurySafe: "",
      operatorSafe: "",
      restaurantLegalEntity: "",
      initialPrice: "1",
      tokenForSale: "100000",
      saleStartDate: new Date(),
      saleEndDate: new Date(),
      minInvestment: "500",
      maxInvestment: "25000",
      fundsRecipient: "",
      whitelisting: "required"
    }
  });

  const handleSaveDraft = () => {
    console.log('Saving configuration as draft');
    // Would implement actual save functionality here
  };

  const handleProceedToReview = () => {
    router.push('/admin/restaurants/onboard/step2');
  };

  return (
    <div className="container mx-auto py-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Restaurant Tokenization & Initial Sale Setup
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Draft</p>
        <p className="text-muted-foreground mt-2">
          Enter details to configure a new restaurant tokenization and its initial sale.
          You can save this configuration as a draft and return to it later.
        </p>
      </div>

      <Form {...form}>  
        <form onSubmit={form.handleSubmit(handleProceedToReview)} className="space-y-6">
          {/* Restaurant & RMOT Core Details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">
                Restaurant & Token Core Details
              </CardTitle>
              <CardDescription>
                Configure the restaurant details and core token settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="legalEntityName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Legal Entity Name</FormLabel>
                    <FormControl>
                      <Input placeholder="La Pizzeria Divina LLC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Name</FormLabel>
                    <FormControl>
                      <Input placeholder="La Pizzeria Divina" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zip Code</FormLabel>
                      <FormControl>
                        <Input placeholder="33131" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormItem>
                  <FormLabel>Seq. No (Auto)</FormLabel>
                  <Input placeholder="05" readOnly className="bg-muted" />
                </FormItem>
                <FormItem>
                  <FormLabel>On-Chain ID</FormLabel>
                  <Input value="33131-05-LPDLLC" readOnly className="bg-muted" />
                </FormItem>
              </div>
              
              <FormField
                control={form.control}
                name="totalRmotSupply"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total RMOT Supply</FormLabel>
                    <FormControl>
                      <NumericFormat
                        customInput={Input}
                        thousandSeparator=","
                        valueIsNumericString
                        placeholder="500,000"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                        value={field.value}
                      />
                    </FormControl>
                    <FormDescription>Total number of tokens to be minted</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="rmotSymbol"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RMOT Symbol</FormLabel>
                    <FormControl>
                      <Input placeholder="RMOT-PIZZADIV" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          {/* Treasury Safe Setup */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">
                Treasury Safe Setup
              </CardTitle>
              <CardDescription>
                Configure the treasury and operator safe addresses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="treasurySafe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Treasury Safe Address</FormLabel>
                    <FormControl>
                      <Input placeholder="0xTreasurySafe..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="operatorSafe"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operator Safe Address</FormLabel>
                    <FormControl>
                      <Input placeholder="0xOperatorSafe..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="restaurantLegalEntity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Restaurant Legal Entity Address</FormLabel>
                    <FormControl>
                      <Input placeholder="0xRestaurantLegalEntity..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          {/* Initial Token Sale Configuration */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">
                Initial Token Sale Configuration
              </CardTitle>
              <CardDescription>
                Configure the initial token sale parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="initialPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Price (USD)</FormLabel>
                    <FormControl>
                      <NumericFormat
                        customInput={Input}
                        thousandSeparator=","
                        decimalScale={2}
                        fixedDecimalScale
                        prefix="$"
                        valueIsNumericString
                        placeholder="$1.00"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                        value={field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tokenForSale"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tokens for Sale</FormLabel>
                    <FormControl>
                      <NumericFormat
                        customInput={Input}
                        thousandSeparator=","
                        valueIsNumericString
                        placeholder="100,000"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                        value={field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="saleStartDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Sale Start Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value ? new Date(field.value) : undefined}
                          onChange={(date) => field.onChange(date)}

                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="saleEndDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Sale End Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value ? new Date(field.value) : undefined}
                          onChange={(date) => field.onChange(date)}

                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="minInvestment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Investment (USD)</FormLabel>
                      <FormControl>
                        <NumericFormat
                          customInput={Input}
                          thousandSeparator=","
                          decimalScale={2}
                          prefix="$"
                          valueIsNumericString
                          placeholder="$500"
                          onValueChange={(values) => {
                            field.onChange(values.value);
                          }}
                          value={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="maxInvestment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Investment (USD)</FormLabel>
                      <FormControl>
                        <NumericFormat
                          customInput={Input}
                          thousandSeparator=","
                          decimalScale={2}
                          prefix="$"
                          valueIsNumericString
                          placeholder="$25,000"
                          onValueChange={(values) => {
                            field.onChange(values.value);
                          }}
                          value={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="fundsRecipient"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Funds Recipient Wallet</FormLabel>
                    <FormControl>
                      <Input placeholder="0xRestaurantOpsWallet..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="whitelisting"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Whitelisting</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select option" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="required">Required (Global KYC List)</SelectItem>
                        <SelectItem value="not-required">Not Required</SelectItem>
                        <SelectItem value="custom">Custom Whitelist</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-between border-t pt-6">
            <Button variant="outline" type="button" onClick={handleSaveDraft}>
              <Save className="mr-2 h-4 w-4" />
              Save as Draft
            </Button>
            
            <Button type="submit">
              Proceed to Review
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default AdminQuickTokenizeWizardPage;
