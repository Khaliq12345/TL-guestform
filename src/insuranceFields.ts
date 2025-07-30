
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription as CardDescriptionComponent } from '@/components/ui/card';
import type { TravelFormValues } from '@/lib/form-schemas';
import { useDictionary } from '@/context/DictionaryProvider';

interface InsuranceFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const InsuranceFields: React.FC<InsuranceFieldsProps> = ({ form, index }) => {
  const isDeclined = form.watch(`travelers.${index}.insurance.declined`);
  const basePath = `travelers.${index}.insurance`;
  const { insuranceFields: d } = useDictionary();

  const handleInsuranceOptionChange = (fieldName: keyof TravelFormValues['travelers'][number]['insurance'], checked: boolean | string) => {
    if (checked) {
      if (fieldName !== 'cancellation') form.setValue(`${basePath}.cancellation`, false);
      if (fieldName !== 'supplemental') form.setValue(`${basePath}.supplemental`, false);
      if (fieldName !== 'comprehensive') form.setValue(`${basePath}.comprehensive`, false);
      if (fieldName !== 'declined') form.setValue(`${basePath}.declined`, false);
    }
    form.setValue(`${basePath}.${fieldName}`, checked as boolean);

    if (fieldName === 'declined') {
      if (!checked) { // Unchecked
        form.setValue(`${basePath}.alternative.company`, '');
        form.setValue(`${basePath}.alternative.policyNumber`, '');
        form.setValue(`${basePath}.alternative.phone`, '');
        form.clearErrors(`${basePath}.alternative.company`);
        form.clearErrors(`${basePath}.alternative.policyNumber`);
        form.clearErrors(`${basePath}.alternative.phone`);
      } else { // Checked
         form.trigger(`${basePath}`);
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
          name={`${basePath}.cancellation`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">{d.cancellationLabel}</FormLabel>
                <FormDescription>{d.cancellationDescription}</FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('cancellation', checked)}
                  disabled={isDeclined && field.name !== `${basePath}.declined`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.supplemental`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">{d.supplementalLabel}</FormLabel>
                 <FormDescription>{d.supplementalDescription}</FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('supplemental', checked)}
                  disabled={isDeclined && field.name !== `${basePath}.declined`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.comprehensive`}
          render={({ field }) => (
             <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
               <div className="space-y-0.5">
                 <FormLabel className="text-sm">{d.comprehensiveLabel}</FormLabel>
                 <FormDescription>{d.comprehensiveDescription}</FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => handleInsuranceOptionChange('comprehensive', checked)}
                  disabled={isDeclined && field.name !== `${basePath}.declined`}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`${basePath}.declined`}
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
                    handleInsuranceOptionChange('declined', checked);
                     if (checked) {
                         form.setValue(`${basePath}.cancellation`, false);
                         form.setValue(`${basePath}.supplemental`, false);
                         form.setValue(`${basePath}.comprehensive`, false);
                         form.trigger(`${basePath}`);
                     }
                   }}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {isDeclined && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-4 border-dashed border-destructive/50">
             <p className="md:col-span-2 text-sm text-destructive font-medium">{d.alternativeInsuranceTitle}</p>
            <FormField
              control={form.control}
              name={`${basePath}.alternative.company`}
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
              name={`${basePath}.alternative.policyNumber`}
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
              name={`${basePath}.alternative.phone`}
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
             name={`${basePath}.remarks`}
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
