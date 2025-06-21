
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox'; // Import Checkbox
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription, // Import FormDescription
} from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale for date formatting
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { InitialFormData } from '@/lib/form-schemas';
import { initialFormSchema } from '@/lib/form-schemas';
import { useForm } from 'react-hook-form';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';

interface InitialFormProps {
  onSubmit: (data: InitialFormData) => void;
  isSubmitting: boolean; // New prop for loading state
}

const InitialForm: React.FC<InitialFormProps> = ({ onSubmit, isSubmitting }) => {
  const form = useForm<InitialFormData>({
    resolver: zodResolver(initialFormSchema),
    defaultValues: {
      prenom: '',
      nom: '',
      referenceVoyage: '',
      nom_du_voyage: '',
      emailExpert: '',
      nombreVoyageurs: 1,
      nombreEnfants: 0,
      dateArrivee: undefined,
      dateDepart: undefined,
      depart_fixe: false, // Default value for depart_fixe
      prix_total_voyage: undefined, // Default value for prix_total_voyage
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
            {/* Existing Fields */}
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
              name="nom_du_voyage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du voyage*</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du voyage" {...field} />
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
                    <FormLabel>Email de l'expert voyage*</FormLabel>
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
                  <FormLabel>Nombre <span className="font-bold">total</span> de voyageurs*</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="1"
                      min="1"
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10);
                        field.onChange(isNaN(value) ? '' : value);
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
                      value={field.value ?? ''}
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10);
                        const totalTravelers = form.getValues('nombreVoyageurs');
                         if (isNaN(value)) {
                           field.onChange('');
                         } else if (value >= 0 && value < totalTravelers) {
                           field.onChange(value);
                           form.clearErrors('nombreEnfants');
                         } else if (value >= totalTravelers) {
                             field.onChange(value);
                         } else {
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
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP', { locale: fr })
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
                          onSelect={(date) => {
                              field.onChange(date);
                              form.trigger('dateDepart');
                          }}
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                          initialFocus
                          locale={fr}
                          captionLayout="dropdown-buttons"
                          fromYear={new Date().getFullYear()}
                          toYear={new Date().getFullYear() + 10}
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
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP', { locale: fr })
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
                          onSelect={(date) => {
                             const arrivalDate = form.getValues('dateArrivee');
                             if (arrivalDate && date && date < arrivalDate) {
                                field.onChange(date);
                              } else {
                                 field.onChange(date);
                                 form.clearErrors('dateDepart');
                              }
                          }}
                          disabled={(date) => {
                                const arrivalDate = form.getValues('dateArrivee');
                                return arrivalDate ? date < arrivalDate : date < new Date(new Date().setHours(0, 0, 0, 0));
                             }
                          }
                          initialFocus
                          locale={fr}
                          captionLayout="dropdown-buttons"
                          fromYear={form.getValues('dateArrivee')?.getFullYear() ?? new Date().getFullYear()}
                          toYear={new Date().getFullYear() + 10}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
               control={form.control}
               name="prix_total_voyage"
               render={({ field }) => (
                 <FormItem>
                   <FormLabel>Prix total du voyage* (€)</FormLabel>
                   <FormControl>
                     <Input
                       type="number"
                       step="0.01" // Allow decimals
                       min="0"
                       {...field}
                       value={field.value ?? ''}
                       onChange={(e) => {
                         const value = e.target.value === '' ? '' : parseFloat(e.target.value);
                         field.onChange(value === '' ? undefined : value);
                       }}
                     />
                   </FormControl>
                   <FormMessage />
                 </FormItem>
               )}
             />
             <FormField
                control={form.control}
                name="depart_fixe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="depart_fixe"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel htmlFor="depart_fixe">
                        Départ fixe ?
                      </FormLabel>
                      <FormDescription>
                        Cochez si les dates de départ sont fixes.
                      </FormDescription>
                    </div>
                     <FormMessage />
                  </FormItem>
                )}
              />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sauvegarde...
                </>
              ) : 'Suivant'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default InitialForm;
