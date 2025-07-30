
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { TravelFormValues } from '@/lib/form-schemas';
import { useDictionary } from '@/context/DictionaryProvider';

interface SignatureSectionProps {
  form: UseFormReturn<TravelFormValues>;
}

const SignatureSection: React.FC<SignatureSectionProps> = ({ form }) => {
  const { signature: d } = useDictionary();
  return (
    <Card className="mb-6 border border-border shadow-md rounded-lg">
      <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
        <CardTitle className="text-lg font-semibold">{d.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="text-sm text-muted-foreground space-y-2 mb-4">
            <p><strong>{d.accessibilityTitle}</strong><br/>
              {d.accessibilityText}
            </p>
            <p><strong>{d.airTransportTitle}</strong><br/>
              {d.airTransportText} <a href="https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere</a>
            </p>
            <p><strong>{d.formalitiesTitle}</strong><br/>
              {d.formalitiesText}
            </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {d.agreementText}
        </p>
        <FormField
          control={form.control}
          name="signature"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.fullNameLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.fullNamePlaceholder} {...field} className="border-input focus:border-primary ring-offset-background focus:ring-primary" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};

export default SignatureSection;
