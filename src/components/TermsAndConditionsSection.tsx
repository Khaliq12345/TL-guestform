
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Import CardDescription if needed
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import type { TravelFormValues } from '@/lib/form-schemas'; // Import the main form values type

interface TermsAndConditionsSectionProps {
  form: UseFormReturn<TravelFormValues>; // Use the main form type
}

const TermsAndConditionsSection: React.FC<TermsAndConditionsSectionProps> = ({ form }) => {
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Conditions générales de vente</CardTitle> {/* Already sentence case */}
        {/* <CardDescription>Veuillez accepter les termes ci-dessous.</CardDescription> */}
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
                   Je déclare avoir pris connaissance des conditions générales de vente consultables en <a href="https://www.shantitravel.com/fr/conditions-generales-de-vente" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">« cliquant ici »</a> et les accepter sans réserve.*
                 </FormLabel>
                 {/* Description removed */}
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
                   J’accepte le contrat de voyage.*
                 </FormLabel>
                 {/* Description removed */}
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
