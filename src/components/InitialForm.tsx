
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale for date formatting
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { InitialFormData, initialFormSchema } from '@/lib/form-schemas'; // Import InitialFormData type
import { useForm } from 'react-hook-form';
import { CalendarIcon } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image'; // Import next/image

interface InitialFormProps {
  onSubmit: (data: InitialFormData) => void;
}

const InitialForm: React.FC<InitialFormProps> = ({ onSubmit }) => {
  const form = useForm<InitialFormData>({
    resolver: zodResolver(initialFormSchema),
    defaultValues: {
      prenom: '',
      nom: '',
      referenceVoyage: '',
      emailExpert: '', // Added default value for emailExpert
      nombreVoyageurs: 1,
      nombreEnfants: 0,
      dateArrivee: undefined,
      dateDepart: undefined,
    },
    mode: 'onChange',
  });

  const handleSubmit = (values: InitialFormData) => {
    onSubmit(values);
  };

  return (
    <Card className="w-[90%] md:w-[600px] shadow-lg rounded-lg">
      <CardHeader>
        <CardTitle>Informations de voyage</CardTitle>
        <CardDescription>Entrez les détails de base du voyage pour continuer.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4">
            <FormField
              control={form.control}
              name="prenom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prénom*</FormLabel>
                  <FormControl>
                    <Input placeholder="Prénom" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom*</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="referenceVoyage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Référence de réservation*</FormLabel>
                  <FormControl>
                    <Input placeholder="Référence" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                control={form.control}
                name="emailExpert"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email de l'expert voyage*</FormLabel> {/* Updated label */}
                    <FormControl>
                      <Input type="email" placeholder="expert@exemple.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="nombreVoyageurs"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre total de voyageurs*</FormLabel> {/* Updated label */}
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="1"
                      min="1"
                      {...field}
                      value={field.value} // Keep as number for validation
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10);
                        field.onChange(isNaN(value) ? '' : value); // Pass number or empty string
                        // Revalidate children when total travelers changes
                        form.trigger('nombreEnfants');
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nombreEnfants"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre d'enfants*</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      min="0"
                      {...field}
                      value={field.value} // Keep as number for validation
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10);
                         // Ensure number of children is less than total travelers
                        const totalTravelers = form.getValues('nombreVoyageurs');
                         if (isNaN(value)) {
                           field.onChange(''); // Handle non-numeric input
                         } else if (value >= 0 && value < totalTravelers) {
                           field.onChange(value);
                           form.clearErrors('nombreEnfants'); // Clear error if valid
                         } else if (value >= totalTravelers) {
                             field.onChange(value); // Set the value but let Zod show the error
                         } else {
                           // Handle negative or other invalid cases if needed, though min="0" helps
                           field.onChange('');
                         }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="dateArrivee"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date d'arrivée*</FormLabel>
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
                            {field.value ? (
                              format(field.value, 'PPP', { locale: fr }) // Use French locale for formatting
                            ) : (
                              <span>Choisir une date</span>
                            )}
                             <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start"> {/* Removed fixed width */}
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                              field.onChange(date);
                              // Trigger validation for departure date when arrival changes
                              form.trigger('dateDepart');
                          }}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))} // Disable past dates
                          initialFocus
                          locale={fr} // Use French locale for calendar UI
                          captionLayout="dropdown-buttons" // Use dropdowns for year/month
                          fromYear={new Date().getFullYear()} // Start year selection from current year
                          toYear={new Date().getFullYear() + 10} // End year selection 10 years from now
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateDepart"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date de départ*</FormLabel>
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
                            {field.value ? (
                              format(field.value, 'PPP', { locale: fr }) // Use French locale for formatting
                            ) : (
                              <span>Choisir une date</span>
                            )}
                             <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start"> {/* Removed fixed width */}
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                             const arrivalDate = form.getValues('dateArrivee');
                             if (arrivalDate && date && date < arrivalDate) {
                                // This case should ideally be prevented by the disabled check,
                                // but keep the Zod validation as the source of truth.
                                field.onChange(date); // Set the value but let Zod show the error
                              } else {
                                 field.onChange(date);
                                 form.clearErrors('dateDepart'); // Clear error if valid
                              }
                          }}
                          disabled={(date) => {
                                const arrivalDate = form.getValues('dateArrivee');
                                // Disable dates strictly before the arrival date
                                return arrivalDate ? date < arrivalDate : date < new Date(new Date().setHours(0, 0, 0, 0));
                             }
                          }
                          initialFocus
                          locale={fr} // Use French locale for calendar UI
                          captionLayout="dropdown-buttons" // Use dropdowns for year/month
                          fromYear={form.getValues('dateArrivee')?.getFullYear() ?? new Date().getFullYear()} // Start from arrival year or current year
                          toYear={new Date().getFullYear() + 10} // End year selection 10 years from now
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full">
              Suivant
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default InitialForm;
