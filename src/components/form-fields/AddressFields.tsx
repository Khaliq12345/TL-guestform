
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TravelFormValues } from '@/lib/form-schemas';
import { useDictionary } from '@/context/DictionaryProvider';

interface AddressFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const AddressFields: React.FC<AddressFieldsProps> = ({ form, index }) => {
  const { addressFields: d } = useDictionary();
  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">{d.title}</CardTitle>
       </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.address.addressLine1`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>{d.address1Label}</FormLabel>
              <FormControl>
                <Input placeholder={d.address1Placeholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.address.addressLine2`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>{d.address2Label}</FormLabel>
              <FormControl>
                <Input placeholder={d.address2Placeholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.address.postalCode`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.postalCodeLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.postalCodePlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.address.city`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.cityLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.cityPlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.address.country`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>{d.countryLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.countryPlaceholder} {...field} />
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
