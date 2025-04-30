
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { InitialFormData, initialFormSchema } from '@/lib/form-schemas'; // Import InitialFormData type
import { useForm } from 'react-hook-form';
import { CalendarIcon } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';

interface InitialFormProps {
  onSubmit: (data: InitialFormData) => void;
}

const InitialForm: React.FC<InitialFormProps> = ({ onSubmit }) => {
  const form = useForm<InitialFormData>({
    resolver: zodResolver(initialFormSchema),
    defaultValues: {
      prenom: '',
      nom: '',
      referenceVoyage: 'REF123',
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
        <CardTitle>Voyage Information</CardTitle>
        <CardDescription>Enter basic travel details to proceed.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4">
            <FormField
              control={form.control}
              name="prenom"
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
              name="nom"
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
              name="referenceVoyage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Booking Reference</FormLabel>
                  <FormControl>
                    <Input placeholder="REF123" {...field} />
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
                  <FormLabel>Number of Travelers</FormLabel>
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
                  <FormLabel>Number of Children</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      min="0"
                      {...field}
                      value={field.value} // Keep as number for validation
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10);
                         // Ensure number of children does not exceed total travelers
                        const totalTravelers = form.getValues('nombreVoyageurs');
                        if (!isNaN(value) && value >= 0 && value <= totalTravelers) {
                           field.onChange(value);
                        } else if (e.target.value === '') {
                            field.onChange(''); // Allow clearing the field
                        } else if (!isNaN(value) && value > totalTravelers) {
                            form.setError('nombreEnfants', { type: 'manual', message: 'Children cannot exceed total travelers.' });
                         } else {
                             field.onChange(''); // Handle invalid input like non-numeric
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
                    <FormLabel>Arrival Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full md:w-[240px] pl-3 text-left font-normal',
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
                          disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))} // Disable past dates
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
                name="dateDepart"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Departure Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full md:w-[240px] pl-3 text-left font-normal',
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
                          onSelect={(date) => {
                             const arrivalDate = form.getValues('dateArrivee');
                             if (arrivalDate && date && date < arrivalDate) {
                                form.setError('dateDepart', { type: 'manual', message: 'Departure date must be after arrival date.' });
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
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Next</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default InitialForm;
