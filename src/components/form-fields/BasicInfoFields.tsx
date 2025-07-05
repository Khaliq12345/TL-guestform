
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr, enUS, de } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { TravelFormValues } from '@/lib/form-schemas';
import { useParams } from 'next/navigation';
import { useDictionary } from '@/context/DictionaryProvider';

interface BasicInfoFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const locales: { [key: string]: Locale } = { fr, en: enUS, de };

const BasicInfoFields: React.FC<BasicInfoFieldsProps> = ({ form, index }) => {
    const params = useParams();
    const lang = params.lang as string;
    const dateLocale = locales[lang] || fr;
    const { basicInfoFields: d } = useDictionary();
    
    return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField
        control={form.control}
        name={`travelers.${index}.firstName`}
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
        name={`travelers.${index}.lastName`}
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
        name={`travelers.${index}.salutation`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{d.salutationLabel}</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value || '1'}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder={d.salutationPlaceholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="1">{d.mr}</SelectItem>
                <SelectItem value="2">{d.mrs}</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`travelers.${index}.dateOfBirth`}
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>{d.dobLabel}</FormLabel>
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
                      format(field.value, 'PPP', { locale: dateLocale })
                    ) : (
                      <span>{d.chooseDate}</span>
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
                  fromYear={1930}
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
         name={`travelers.${index}.ageCategory`}
         render={({ field }) => (
           <FormItem className="space-y-3">
             <FormLabel>{d.ageCategoryLabel}</FormLabel>
             <FormControl>
               <RadioGroup
                 onValueChange={field.onChange}
                 defaultValue={field.value || 'adult'}
                 className="flex flex-col space-y-1"
               >
                 <FormItem className="flex items-center space-x-3 space-y-0">
                   <FormControl>
                     <RadioGroupItem value="adult" id={`adult-${index}`} />
                   </FormControl>
                   <Label htmlFor={`adult-${index}`} className="font-normal">
                     {d.adult}
                   </Label>
                 </FormItem>
                 <FormItem className="flex items-center space-x-3 space-y-0">
                   <FormControl>
                     <RadioGroupItem value="child" id={`child-${index}`} />
                   </FormControl>
                   <Label htmlFor={`child-${index}`} className="font-normal">
                     {d.child}
                   </Label>
                 </FormItem>
               </RadioGroup>
             </FormControl>
             <FormMessage />
           </FormItem>
         )}
       />
      <FormField
        control={form.control}
        name={`travelers.${index}.email`}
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
        name={`travelers.${index}.phone`}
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
  );
};

export default BasicInfoFields;
