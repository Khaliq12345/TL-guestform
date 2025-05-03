
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { TravelFormValues } from '@/lib/form-schemas'; // Import the main form values type

interface EmergencyContactSectionProps {
  form: UseFormReturn<TravelFormValues>; // Use the main form type
}

const EmergencyContactSection: React.FC<EmergencyContactSectionProps> = ({ form }) => {
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">Contact d'urgence</CardTitle> {/* Updated to sentence case */}
        <CardDescription>Personne à contacter en cas d'urgence pendant le voyage.</CardDescription>
      </CardHeader>
      <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={form.control}
          name="urgence.prenom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prénom*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Prénom du contact d'urgence" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="urgence.nom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom*</FormLabel> {/* Already sentence case */}
              <FormControl>
                <Input placeholder="Nom du contact d'urgence" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="urgence.email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Adresse email*</FormLabel> {/* Updated to sentence case */}
              <FormControl>
                <Input type="email" placeholder="contact.urgence@exemple.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="urgence.telephone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Numéro de téléphone 24/7*</FormLabel> {/* Updated to sentence case */}
              <FormControl>
                <Input type="tel" placeholder="Numéro de téléphone joignable" {...field} />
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
