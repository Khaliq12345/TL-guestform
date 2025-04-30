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
        <CardTitle className="text-lg font-semibold">Termes et Conditions</CardTitle>
        <CardDescription>
          Veuillez lire et accepter les termes pour finaliser votre réservation.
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
                   Accepter les Conditions Générales de Vente (CGV)
                 </FormLabel>
                 <FormDescription>
                   En cochant cette case, vous confirmez avoir lu et accepté les <a href="/terms" target="_blank" className="underline text-primary hover:text-primary/80">Conditions Générales de Vente</a>.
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
                   Accepter le Contrat de Voyage
                 </FormLabel>
                 <FormDescription>
                   En cochant cette case, vous confirmez avoir lu et accepté les termes du <a href="/contract" target="_blank" className="underline text-primary hover:text-primary/80">Contrat de Voyage</a>.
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
