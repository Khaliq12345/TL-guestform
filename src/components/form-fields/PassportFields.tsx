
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
import { fr, enUS, de } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TravelFormValues } from '@/lib/form-schemas';
import { Dictionary } from '@/lib/get-dictionary';
import { useParams } from 'next/navigation';

interface PassportFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
  dictionary: Dictionary['passportFields'];
}

const locales: { [key: string]: Locale } = { fr, en: enUS, de };

const PassportFields: React.FC<PassportFieldsProps> = ({ form, index, dictionary: d }) => {
    const params = useParams();
    const lang = params.lang as string;
    const dateLocale = locales[lang] || fr;
    
    const watchedIssueDate = form.watch(`travelers.${index}.passeport.dateDelivrance`);

    const getValidDate = (dateInput: Date | string | undefined | null): Date | null => {
        if (dateInput instanceof Date && isValid(dateInput)) {
            return dateInput;
        }
        if (typeof dateInput === 'string') {
            try {
                const parsed = parseISO(dateInput);
                if (isValid(parsed)) {
                    return parsed;
                }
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

    const issueDate = getValidDate(watchedIssueDate);

  return (
    <Card className="border-border shadow-sm rounded-md">
       <CardHeader className="bg-muted/30 p-3 rounded-t-md">
         <CardTitle className="text-base font-medium">{d.title}</CardTitle>
       </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name={`travelers.${index}.passeport.numero`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{d.passportNumberLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.passportNumberPlaceholder} {...field} />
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
              <FormLabel>{d.issuingCountryLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.issuingCountryPlaceholder} {...field} />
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
              <FormLabel>{d.issueDateLabel}</FormLabel>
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
                      {getValidDate(field.value) ? (
                        format(getValidDate(field.value)!, 'PPP', { locale: dateLocale })
                      ) : (
                        <span>{d.chooseIssueDate}</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={getValidDate(field.value) ?? undefined}
                    onSelect={(date) => {
                        field.onChange(date);
                        form.trigger(`travelers.${index}.passeport.dateExpiration`);
                    }}
                    captionLayout="dropdown-buttons"
                    fromYear={new Date().getFullYear() - 15}
                    toYear={new Date().getFullYear()}
                    disabled={(date) => date > new Date()}
                    initialFocus
                    locale={dateLocale}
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
              <FormLabel>{d.expiryDateLabel}</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                      disabled={!issueDate}
                    >
                      {getValidDate(field.value) ? (
                        format(getValidDate(field.value)!, 'PPP', { locale: dateLocale })
                      ) : (
                        <span>{d.chooseExpiryDate}</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                   <Calendar
                      mode="single"
                      selected={getValidDate(field.value) ?? undefined}
                       onSelect={(date) => {
                         if (issueDate && date && date <= issueDate) {
                           field.onChange(date);
                         } else {
                           field.onChange(date);
                           form.clearErrors(`travelers.${index}.passeport.dateExpiration`);
                         }
                       }}
                       captionLayout="dropdown-buttons"
                       fromYear={issueDate ? issueDate.getFullYear() : new Date().getFullYear()}
                       toYear={new Date().getFullYear() + 15}
                       disabled={(date) => issueDate ? date <= issueDate : date <= new Date(new Date().setHours(0,0,0,0))}
                       initialFocus
                       locale={dateLocale}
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
              <FormLabel>{d.visaNumberLabel}</FormLabel>
              <FormControl>
                <Input placeholder={d.visaNumberPlaceholder} {...field} />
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
