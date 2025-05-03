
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
import { fr } from 'date-fns/locale'; // Import French locale
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox'; // Keep Checkbox for GDPR
import { TravelFormValues } from '@/lib/form-schemas';

interface BasicInfoFieldsProps {
  form: UseFormReturn<TravelFormValues>;
  index: number;
}

const BasicInfoFields: React.FC<BasicInfoFieldsProps> = ({ form, index }) => {
    const birthDate = form.watch(`travelers.${index}.dateNaissance`);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField
        control={form.control}
        name={`travelers.${index}.prenom`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Prénom*</FormLabel> {/* Already sentence case */}
            <FormControl>
              <Input placeholder="Prénom" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`travelers.${index}.nom`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nom*</FormLabel> {/* Already sentence case */}
            <FormControl>
              <Input placeholder="Nom" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`travelers.${index}.civIdx`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Civilité*</FormLabel> {/* Already sentence case */}
            <Select onValueChange={field.onChange} defaultValue={field.value || '1'}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une civilité" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="1">M.</SelectItem>
                <SelectItem value="2">Mme.</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`travelers.${index}.dateNaissance`}
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Date de naissance*</FormLabel> {/* Updated to sentence case */}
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
                      format(field.value, 'PPP', { locale: fr }) // Use French locale for formatting
                    ) : (
                      <span>Choisir une date</span>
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
                  disabled={(date) => date > new Date()} // Disable future dates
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
         name={`travelers.${index}.estEnfant`}
         render={({ field }) => (
           <FormItem className="space-y-3">
             <FormLabel>Catégorie d'âge*</FormLabel> {/* Already sentence case */}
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
                     Adulte
                   </Label>
                 </FormItem>
                 <FormItem className="flex items-center space-x-3 space-y-0">
                   <FormControl>
                     <RadioGroupItem value="child" id={`child-${index}`} />
                   </FormControl>
                   <Label htmlFor={`child-${index}`} className="font-normal">
                     Enfant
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
            <FormLabel>Email*</FormLabel> {/* Already sentence case */}
            <FormControl>
              <Input type="email" placeholder="email@exemple.com" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`travelers.${index}.tel`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Numéro de téléphone*</FormLabel> {/* Updated to sentence case */}
            <FormControl>
              <Input type="tel" placeholder="+33 1 23 45 67 89" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

       {/* GDPR Consent - Moved to InsuranceFields */}
    </div>
  );
};

export default BasicInfoFields;
