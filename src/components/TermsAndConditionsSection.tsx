
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import type { TravelFormValues } from '@/lib/form-schemas';
import { useDictionary } from '@/context/DictionaryProvider';

interface TermsAndConditionsSectionProps {
  form: UseFormReturn<TravelFormValues>;
}

const TermsAndConditionsSection: React.FC<TermsAndConditionsSectionProps> = ({ form }) => {
  const { terms: d } = useDictionary();

  const cgvParts = d.cgv.split('{link}');

  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">{d.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 grid gap-4">
        <FormField
          control={form.control}
          name="conditions.cgvAccepted"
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
                    {cgvParts[0]}
                    <a href="https://www.tierra-latina.com/conditions-de-ventes" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">
                        {d.linkText}
                    </a>
                    {cgvParts[1]}
                 </FormLabel>
                 <FormMessage />
               </div>
             </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="conditions.contractAccepted"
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
                   {d.contract}
                 </FormLabel>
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
