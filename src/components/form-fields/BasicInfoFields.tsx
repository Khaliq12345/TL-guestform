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
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox'; // Added import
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
            <FormLabel>First Name</FormLabel>
            <FormControl>
              <Input placeholder="First Name" {...field} />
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
            <FormLabel>Last Name</FormLabel>
            <FormControl>
              <Input placeholder="Last Name" {...field} />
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
            <FormLabel>Salutation</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value || '1'}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select a salutation" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="1">Mr.</SelectItem>
                <SelectItem value="2">Mrs.</SelectItem>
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
            <FormLabel>Birth Date</FormLabel>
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
                      format(field.value, 'PPP')
                    ) : (
                      <span>Pick a date</span>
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
             <FormLabel>Age Category</FormLabel>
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
                     Adult
                   </Label>
                 </FormItem>
                 <FormItem className="flex items-center space-x-3 space-y-0">
                   <FormControl>
                     <RadioGroupItem value="child" id={`child-${index}`} />
                   </FormControl>
                   <Label htmlFor={`child-${index}`} className="font-normal">
                     Child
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
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type="email" placeholder="email@example.com" {...field} />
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
            <FormLabel>Phone Number</FormLabel>
            <FormControl>
              <Input type="tel" placeholder="+1 123 456 7890" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
       <FormField
        control={form.control}
        name={`travelers.${index}.gdprConsent`}
        render={({ field }) => (
           <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 md:col-span-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    GDPR Consent
                  </FormLabel>
                   <p className="text-sm text-muted-foreground">
                      I consent to the processing of my personal data according to the GDPR.
                    </p>
                  <FormMessage />
                </div>
              </FormItem>
        )}
      />
    </div>
  );
};

export default BasicInfoFields;
