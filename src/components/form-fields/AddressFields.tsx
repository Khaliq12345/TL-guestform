
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TravelFormValues } from '@/lib/form-schemas';

interface AddressFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const AddressFields: React.FC<AddressFieldsProps> = ({ form, index }) => {
  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">Informations d'adresse</CardTitle> {/* Updated to sentence case */}
         {/* <CardDescription>Entrez les détails de l'adresse pour le voyageur {index + 1}.</CardDescription> */}
       </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.adresse.ligne1`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Adresse 1*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Adresse, Boîte postale, nom de l'entreprise, c/o" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.adresse.ligne2`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Adresse 2 (optionnel)</FormLabel> {/* Updated to sentence case */}
              <FormControl>
                <Input placeholder="Appartement, suite, unité, bâtiment, étage, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.adresse.codePostal`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code postal*</FormLabel> {/* Updated to sentence case */}
              <FormControl>
                <Input placeholder="Code Postal" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.adresse.ville`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ville*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Ville" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.adresse.pays`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Pays*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Pays" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};

export default AddressFields;
