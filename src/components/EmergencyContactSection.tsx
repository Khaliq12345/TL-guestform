
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { TravelFormValues } from '@/lib/form-schemas';
import { useDictionary } from '@/context/DictionaryProvider';

interface EmergencyContactSectionProps {
  form: UseFormReturn<TravelFormValues>;
}

const EmergencyContactSection: React.FC<EmergencyContactSectionProps> = ({ form }) => {
  const { emergencyContact: d } = useDictionary();
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">{d.title}</CardTitle>
        <CardDescription>{d.description}</CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={form.control}
          name="emergencyContact.firstName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.firstNameLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.firstNamePlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="emergencyContact.lastName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.lastNameLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.lastNamePlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="emergencyContact.email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.emailLabel}</FormLabel>
              <FormControl>
                <Input type="email" placeholder={d.emailPlaceholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="emergencyContact.phone"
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
      </CardContent>
    </Card>
  );
};

export default EmergencyContactSection;
