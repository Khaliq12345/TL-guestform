'use client';

import React from 'react';
import { UseFormReturn, Controller } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TravelFormValues } from '@/lib/form-schemas';

interface InsuranceFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const InsuranceFields: React.FC<InsuranceFieldsProps> = ({ form, index }) => {
  // Watch the 'refused' checkbox state for conditional rendering
  const isRefused = form.watch(`travelers.${index}.assurance.refused`);

  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">Insurance Options</CardTitle>
         <CardDescription>Select insurance or provide alternative details if refused.</CardDescription>
       </CardHeader>
      <CardContent className="p-4 grid gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.assurance.shantiAnnulation`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">Cancellation Insurance</FormLabel>
                <FormDescription>
                  Cover expenses in case of cancellation.
                </FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                     field.onChange(checked);
                     // If checking this, uncheck 'refused'
                     if (checked) {
                        form.setValue(`travelers.${index}.assurance.refused`, false);
                     }
                  }}
                  disabled={isRefused} // Disable if 'refused' is checked
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.assurance.shantiComplementaire`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">Complementary Insurance</FormLabel>
                 <FormDescription>
                   Additional coverage for your trip.
                 </FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                     field.onChange(checked);
                      if (checked) {
                         form.setValue(`travelers.${index}.assurance.refused`, false);
                      }
                   }}
                   disabled={isRefused}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.assurance.shantiMultirisque`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">Multi-risk Insurance</FormLabel>
                 <FormDescription>
                   Comprehensive coverage for various risks.
                 </FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                   onCheckedChange={(checked) => {
                       field.onChange(checked);
                       if (checked) {
                          form.setValue(`travelers.${index}.assurance.refused`, false);
                       }
                    }}
                   disabled={isRefused}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.assurance.refused`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">Refuse Provided Insurance</FormLabel>
                <FormDescription>
                  Select if you have alternative insurance.
                </FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                      field.onChange(checked);
                      // If refusing, uncheck other options
                      if (checked) {
                          form.setValue(`travelers.${index}.assurance.shantiAnnulation`, false);
                          form.setValue(`travelers.${index}.assurance.shantiComplementaire`, false);
                          form.setValue(`travelers.${index}.assurance.shantiMultirisque`, false);
                           // Trigger validation as 'autre' fields might become required
                          form.trigger(`travelers.${index}.assurance`);
                      }
                   }}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Conditional Section for Alternative Insurance */}
        {isRefused && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-4 border-dashed border-destructive/50">
             <p className="md:col-span-2 text-sm text-destructive font-medium">Please provide your alternative insurance details:</p>
            <FormField
              control={form.control}
              name={`travelers.${index}.assurance.autre.compagnie`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alternative Insurance Company</FormLabel>
                  <FormControl>
                    <Input placeholder="Insurance Company Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`travelers.${index}.assurance.autre.contrat`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alternative Insurance Contract No.</FormLabel>
                  <FormControl>
                    <Input placeholder="Policy or Contract Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`travelers.${index}.assurance.autre.telephone`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alternative Insurance Phone</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Contact Phone Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Remarks Field - always visible */}
         <FormField
             control={form.control}
             name={`travelers.${index}.assurance.remarques`} // Adjusted name to be under assurance for grouping
             render={({ field }) => (
               <FormItem className="mt-4">
                 <FormLabel>Remarks and Special Requests</FormLabel>
                  <FormDescription>
                      (e.g., meals, comfort, allergies, medical conditions)
                  </FormDescription>
                 <FormControl>
                   <Textarea
                     placeholder="Enter any special requests or remarks here..."
                     {...field}
                     rows={3}
                     className="resize-y"
                   />
                 </FormControl>
                 <FormMessage />
               </FormItem>
             )}
           />

      </CardContent>
    </Card>
  );
};

export default InsuranceFields;
