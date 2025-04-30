
'use client';

import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TravelFormValues } from '@/lib/form-schemas';

interface PassportFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const PassportFields: React.FC<PassportFieldsProps> = ({ form, index }) => {
    const issueDate = form.watch(`travelers.${index}.passeport.dateDelivrance`); // Watch issue date

  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">Informations du Passeport</CardTitle>
         {/* <CardDescription>Entrez les détails du passeport pour le voyageur {index + 1}.</CardDescription> */}
       </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.numero`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Numéro de Passeport*</FormLabel>
              <FormControl>
                <Input placeholder="Numéro de Passeport" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.pays`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pays Émetteur*</FormLabel>
              <FormControl>
                <Input placeholder="Pays Émetteur" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.dateDelivrance`}
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date de Délivrance*</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? (
                        format(field.value, 'PPP', { locale: fr })
                      ) : (
                        <span>Choisir une date de délivrance</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    captionLayout="dropdown-buttons"
                    fromYear={new Date().getFullYear() - 15} // Allow passports issued up to 15 years ago
                    toYear={new Date().getFullYear()}
                    disabled={(date) => date > new Date()} // Cannot be issued in the future
                    initialFocus
                    locale={fr} // Use French locale for calendar
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.dateExpiration`}
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date d'Expiration*</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                      disabled={!issueDate} // Disable if issue date is not set
                    >
                      {field.value ? (
                        format(field.value, 'PPP', { locale: fr })
                      ) : (
                        <span>Choisir une date d'expiration</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                   <Calendar
                      mode="single"
                      selected={field.value}
                       onSelect={(date) => {
                         if (issueDate && date && date <= issueDate) {
                            form.setError(`travelers.${index}.passeport.dateExpiration`, { type: 'manual', message: 'L\'expiration doit être après la date de délivrance.' });
                          } else {
                             field.onChange(date);
                             form.clearErrors(`travelers.${index}.passeport.dateExpiration`);
                          }
                       }}
                       captionLayout="dropdown-buttons"
                       fromYear={issueDate ? issueDate.getFullYear() : new Date().getFullYear()}
                       toYear={new Date().getFullYear() + 15} // Allow expiration up to 15 years in future
                       disabled={(date) => issueDate ? date <= issueDate : date <= new Date()} // Must expire after issue date (or today if no issue date)
                       initialFocus
                       locale={fr} // Use French locale for calendar
                   />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.visa`}
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Numéro de Visa (Optionnel)</FormLabel>
              <FormControl>
                <Input placeholder="Numéro de Visa (si applicable)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
};

export default PassportFields;

