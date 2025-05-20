
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription as CardDescriptionComponent } from '@/components/ui/card'; // Renamed CardDescription import
import type { TravelFormValues } from '@/lib/form-schemas';

interface InsuranceFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const InsuranceFields: React.FC<InsuranceFieldsProps> = ({ form, index }) => {
  // Watch the 'refused' checkbox state for conditional rendering
  const isRefused = form.watch(`travelers.${index}.assurance.refused`);
  const basePath = `travelers.${index}.assurance`;

  const handleInsuranceOptionChange = (fieldName: keyof TravelFormValues['travelers'][number]['assurance'], checked: boolean | string) => {
    if (checked) {
      // Uncheck other insurance options
      if (fieldName !== 'shantiAnnulation') form.setValue(`${basePath}.shantiAnnulation`, false);
      if (fieldName !== 'shantiComplementaire') form.setValue(`${basePath}.shantiComplementaire`, false);
      if (fieldName !== 'shantiMultirisque') form.setValue(`${basePath}.shantiMultirisque`, false);
      if (fieldName !== 'refused') form.setValue(`${basePath}.refused`, false);
    }
    // Update the current field
    form.setValue(`${basePath}.${fieldName}`, checked as boolean);

    // If 'refused' is checked, trigger validation for 'autre' fields
    if (fieldName === 'refused') {
      if (checked) {
        form.trigger(`${basePath}`);
      } else {
        // If 'refused' is unchecked, clear the 'autre' fields
        form.setValue(`${basePath}.autre.compagnie`, '');
        form.setValue(`${basePath}.autre.contrat`, '');
        form.setValue(`${basePath}.autre.telephone`, '');
        // Optionally, clear errors for these fields if they were previously triggered
        form.clearErrors(`${basePath}.autre.compagnie`);
        form.clearErrors(`${basePath}.autre.contrat`);
        form.clearErrors(`${basePath}.autre.telephone`);
      }
    }
  };


  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">Options d'assurance</CardTitle>
         <CardDescriptionComponent>Sélectionnez une assurance ou fournissez des détails alternatifs si refusée.</CardDescriptionComponent>
       </CardHeader>
      <CardContent className="p-4 grid gap-4">
        <FormField
          control={form.control}
          name={`${basePath}.shantiAnnulation`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-background">
              <div className="space-y-0.5">
                <FormLabel className="text-sm">Assurance annulation</FormLabel>
                <FormDescription>
                  Couvre les frais en cas d'annulation.
                </FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    handleInsuranceOptionChange('shantiAnnulation', checked);
                  }}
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
                 <FormLabel className="text-sm">Assurance complémentaire</FormLabel>
                 <FormDescription>
                   Couverture additionnelle pour votre voyage.
                 </FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    handleInsuranceOptionChange('shantiComplementaire', checked);
                  }}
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
                 <FormLabel className="text-sm">Assurance multirisque</FormLabel>
                 <FormDescription>
                   Couverture complète pour divers risques.
                 </FormDescription>
               </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                   onCheckedChange={(checked) => {
                    handleInsuranceOptionChange('shantiMultirisque', checked);
                   }}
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
                <FormLabel className="text-sm">Refuser l'assurance proposée</FormLabel>
                <FormDescription>
                  Sélectionnez si vous avez une assurance alternative.
                </FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    handleInsuranceOptionChange('refused', checked);
                     // If refusing, uncheck other options specifically here
                     if (checked) {
                         form.setValue(`${basePath}.shantiAnnulation`, false);
                         form.setValue(`${basePath}.shantiComplementaire`, false);
                         form.setValue(`${basePath}.shantiMultirisque`, false);
                         form.trigger(`${basePath}`); // Trigger validation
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
             <p className="md:col-span-2 text-sm text-destructive font-medium">Veuillez fournir les détails de votre assurance alternative :</p>
            <FormField
              control={form.control}
              name={`${basePath}.autre.compagnie`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Compagnie*</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom de la compagnie" {...field} />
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
                  <FormLabel>Numéro de contrat*</FormLabel>
                  <FormControl>
                    <Input placeholder="Numéro de police" {...field} />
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
                  <FormLabel>Tel.*</FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Numéro de téléphone" {...field} />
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
             name={`${basePath}.remarques`} // Adjusted name to be under assurance for grouping
             render={({ field }) => (
               <FormItem className="mt-4">
                 <FormLabel>Remarques et demandes particulières</FormLabel>
                  <FormDescription>
                      (ex: repas, confort, allergies, conditions médicales)
                  </FormDescription>
                 <FormControl>
                   <Textarea
                     placeholder="Entrez ici toute demande spéciale ou remarque..."
                     {...field}
                     rows={3}
                     className="resize-y"
                   />
                 </FormControl>
                 <FormMessage />
                  {/* Added text below textarea */}
                  <p className="text-xs text-muted-foreground mt-2">
                    Nous vous remercions de nous transmettre le plus tôt possible toute demande particulière vous concernant (repas spéciaux, confort particulier…).
                    Toute demande non formulée au préalable ne pourra faire l'objet d'une réclamation;
                    Shanti Travel vous reviendra pour vous confirmer la faisabilité de vos souhaits.
                 </p>
               </FormItem>
             )}
           />

         {/* GDPR Data Deletion Checkbox */}
          <FormField
            control={form.control}
            name={`${basePath}.gdprConsent`} // Corrected name to be under assurance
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
                    Veuillez effacer les données liées à mes documents d'identité après la fin du voyage.*
                  </FormLabel>
                  <FormDescription>
                    Si vous ne souhaitez pas que l'ensemble de vos données personnelles soient conservées par notre entreprise, vous pouvez demander la suppression de celles-ci à tout moment, conformément aux lois en vigueur sur la protection des données.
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
