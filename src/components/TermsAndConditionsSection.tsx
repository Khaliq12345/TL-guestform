'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { TravelFormValues } from '@/lib/form-schemas'; // Import the main form values type

interface TermsAndConditionsSectionProps {
  form: UseFormReturn<TravelFormValues>; // Use the main form type
}

const TermsAndConditionsSection: React.FC<TermsAndConditionsSectionProps> = ({ form }) => {
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Terms and Conditions</CardTitle>
        <CardDescription>
          Please review and accept the terms to complete your booking.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid gap-4">
        <FormField
          control={form.control}
          name="conditions.cgvAcceptees"
          render={({ field }) => (
             <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-background">
               <FormControl>
                 <Checkbox
                   checked={field.value}
                   onCheckedChange={field.onChange}
                    aria-labelledby={`terms-label-${field.name}`}
                 />
               </FormControl>
               <div className="space-y-1 leading-none">
                 <FormLabel id={`terms-label-${field.name}`}>
                   Accept General Terms and Conditions (CGV)
                 </FormLabel>
                 <FormDescription>
                   By checking this box, you confirm you have read and agree to the <a href="/terms" target="_blank" className="underline text-primary hover:text-primary/80">General Terms and Conditions</a>.
                 </FormDescription>
                 <FormMessage />
               </div>
             </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="conditions.contratAccepte"
          render={({ field }) => (
             <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-background">
               <FormControl>
                 <Checkbox
                   checked={field.value}
                   onCheckedChange={field.onChange}
                   aria-labelledby={`contract-label-${field.name}`}
                 />
               </FormControl>
               <div className="space-y-1 leading-none">
                 <FormLabel id={`contract-label-${field.name}`}>
                   Accept Travel Contract
                 </FormLabel>
                 <FormDescription>
                   By checking this box, you confirm you have read and agree to the terms of the <a href="/contract" target="_blank" className="underline text-primary hover:text-primary/80">Travel Contract</a>.
                 </FormDescription>
                 <FormMessage />
               </div>
             </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};

export default TermsAndConditionsSection;
