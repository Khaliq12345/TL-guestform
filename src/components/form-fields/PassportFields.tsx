
'use client';

import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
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
import { format, isValid, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { TravelFormValues } from '@/lib/form-schemas';

interface PassportFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const PassportFields: React.FC<PassportFieldsProps> = ({ form, index }) => {
    // Watch the issue date field
    const watchedIssueDate = form.watch(`travelers.${index}.passeport.dateDelivrance`);

    // Helper function to get a valid Date object or null
    const getValidDate = (dateInput: Date | string | undefined | null): Date | null => {
        if (dateInput instanceof Date && isValid(dateInput)) {
            return dateInput;
        }
        if (typeof dateInput === 'string') {
            try {
                const parsed = parseISO(dateInput); // Use parseISO for strings, assuming ISO format from backend/storage
                if (isValid(parsed)) {
                    return parsed;
                }
                // Fallback for non-ISO strings if necessary, e.g., new Date(dateInput)
                 const directParsed = new Date(dateInput);
                 if (isValid(directParsed)) {
                     return directParsed;
                 }
            } catch (e) {
                console.warn("Could not parse date string:", dateInput, e);
            }
        }
        return null;
    };

    const issueDate = getValidDate(watchedIssueDate); // Get a valid Date object or null

  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">Informations du passeport</CardTitle>
         {/* <CardDescription>Entrez les détails du passeport pour le voyageur {index + 1}.</CardDescription> */}
       </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.numero`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Numéro de passeport*</FormLabel>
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
              <FormLabel>Pays émetteur*</FormLabel>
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
              <FormLabel>Date de délivrance*</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal', // Ensure button takes full width
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {getValidDate(field.value) ? ( // Check if current value is valid date before formatting
                        format(getValidDate(field.value)!, 'PPP', { locale: fr }) // Use French locale for formatting
                      ) : (
                        <span>Choisir une date de délivrance</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start"> {/* Match trigger width */}
                  <Calendar
                    mode="single"
                    selected={getValidDate(field.value) ?? undefined} // Use valid date or undefined
                    onSelect={(date) => {
                        field.onChange(date);
                        form.trigger(`travelers.${index}.passeport.dateExpiration`); // Trigger validation for expiry date
                    }}
                    captionLayout="dropdown-buttons" // Ensure dropdowns are enabled
                    fromYear={new Date().getFullYear() - 15} // Allow passports issued up to 15 years ago
                    toYear={new Date().getFullYear()}
                    disabled={(date) => date > new Date()} // Cannot be issued in the future
                    initialFocus
                    locale={fr} // Use French locale for calendar UI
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
              <FormLabel>Date d'expiration*</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal', // Ensure button takes full width
                        !field.value && 'text-muted-foreground'
                      )}
                      disabled={!issueDate} // Disable if issue date is not set or invalid
                    >
                      {getValidDate(field.value) ? ( // Check if current value is valid date before formatting
                        format(getValidDate(field.value)!, 'PPP', { locale: fr }) // Use French locale for formatting
                      ) : (
                        <span>Choisir une date d'expiration</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start"> {/* Match trigger width */}
                   <Calendar
                      mode="single"
                      selected={getValidDate(field.value) ?? undefined} // Use valid date or undefined
                       onSelect={(date) => {
                         // Ensure issueDate is valid before comparing
                         if (issueDate && date && date <= issueDate) {
                           // Set field value but let Zod handle the error display
                           field.onChange(date);
                         } else {
                           field.onChange(date);
                           form.clearErrors(`travelers.${index}.passeport.dateExpiration`);
                         }
                       }}
                       captionLayout="dropdown-buttons" // Ensure dropdowns are enabled
                       // Use issueDate's year if valid, otherwise current year as fallback start
                       fromYear={issueDate ? issueDate.getFullYear() : new Date().getFullYear()}
                       toYear={new Date().getFullYear() + 15} // Allow expiration up to 15 years in future
                       // Disable dates on or before the issueDate (if valid), or today otherwise
                       disabled={(date) => issueDate ? date <= issueDate : date <= new Date(new Date().setHours(0,0,0,0))}
                       initialFocus
                       locale={fr} // Use French locale for calendar UI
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
              <FormLabel>Numéro de visa (optionnel)</FormLabel>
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
