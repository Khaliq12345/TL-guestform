
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription as CardDescriptionComponent } from '@/components/ui/card';
import type { TravelFormValues } from '@/lib/form-schemas';
import { Dictionary } from '@/lib/get-dictionary';

interface InsuranceFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
  dictionary: Dictionary['insuranceFields'];
}

const InsuranceFields: React.FC<InsuranceFieldsProps> = ({ form, index, dictionary: d }) => {
  const isRefused = form.watch(`travelers.${index}.assurance.refused`);
  const basePath = `travelers.${index}.assurance`;

  const handleInsuranceOptionChange = (fieldName: keyof TravelFormValues['travelers'][number]['assurance'], checked: boolean | string) => {
    if (checked) {
      if (fieldName !== 'shantiAnnulation') form.setValue(`${basePath}.shantiAnnulation`, false);
      if (fieldName !== 'shantiComplementaire') form.setValue(`${basePath}.shantiComplementaire`, false);
      if (fieldName !== 'shantiMultirisque') form.setValue(`${basePath}.shantiMultirisque`, false);
      if (fieldName !== 'refused') form.setValue(`${basePath}.refused`, false);
    }
    form.setValue(`${basePath}.${fieldName}`, checked as boolean);

    if (fieldName === 'refused') {
      if (checked) {
        form.trigger(`${basePath}`);
      } else {
        form.setValue(`${basePath}.autre.compagnie`, '');
        form.setValue(`${basePath}.autre.contrat`, '');
        form.setValue(`${basePath}.autre.telephone`, '');
        form.clearErrors(`${basePath}.autre.compagnie`);
        form.clearErrors(`${basePath}.autre.contrat`);
        form.clearErrors(`${basePath}.autre.telephone`);
      }
    }
  };

  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">{d.title}</CardTitle>
         <CardDescriptionComponent>{d.description}</CardDescriptionComponent>
       </CardHeader>
      <CardContent className="p-4 grid gap-4">
        <FormField
          control={form.control}
          name={`${basePath}.shantiAnnulation`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">{d.cancellationLabel}</FormLabel>
                <FormDescription>{d.cancellationDescription}</FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('shantiAnnulation', checked)}
                  disabled={isRefused && field.name !== `${basePath}.refused`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.shantiComplementaire`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">{d.supplementalLabel}</FormLabel>
                 <FormDescription>{d.supplementalDescription}</FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('shantiComplementaire', checked)}
                  disabled={isRefused && field.name !== `${basePath}.refused`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.shantiMultirisque`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">{d.comprehensiveLabel}</FormLabel>
                 <FormDescription>{d.comprehensiveDescription}</FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('shantiMultirisque', checked)}
                  disabled={isRefused && field.name !== `${basePath}.refused`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.refused`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">{d.declineLabel}</FormLabel>
                <FormDescription>{d.declineDescription}</FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    handleInsuranceOptionChange('refused', checked);
                     if (checked) {
                         form.setValue(`${basePath}.shantiAnnulation`, false);
                         form.setValue(`${basePath}.shantiComplementaire`, false);
                         form.setValue(`${basePath}.shantiMultirisque`, false);
                         form.trigger(`${basePath}`);
                     }
                   }}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {isRefused && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-4 border-dashed border-destructive/50">
             <p className="md:col-span-2 text-sm text-destructive font-medium">{d.alternativeInsuranceTitle}</p>
            <FormField
              control={form.control}
              name={`${basePath}.autre.compagnie`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{d.companyLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={d.companyPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`${basePath}.autre.contrat`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{d.policyNumberLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={d.policyNumberPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`${basePath}.autre.telephone`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{d.phoneLabel}</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder={d.phonePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

         <FormField
             control={form.control}
             name={`${basePath}.remarques`}
             render={({ field }) => (
               <FormItem className="mt-4">
                 <FormLabel>{d.remarksLabel}</FormLabel>
                  <FormDescription>{d.remarksDescription}</FormDescription>
                 <FormControl>
                   <Textarea
                     placeholder={d.remarksPlaceholder}
                     {...field}
                     rows={3}
                     className="resize-y"
                   />
                 </FormControl>
                 <FormMessage />
                  <p className="text-xs text-muted-foreground mt-2">
                    {d.remarksNote}
                 </p>
               </FormItem>
             )}
           />

          <FormField
            control={form.control}
            name={`${basePath}.gdprConsent`}
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-background">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-labelledby={`gdpr-delete-label-${index}`}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel id={`gdpr-delete-label-${index}`}>
                    {d.gdprLabel}
                  </FormLabel>
                  <FormDescription>
                    {d.gdprDescription}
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

export default InsuranceFields;
