'use client';

import React, { useState } from 'react';
import { InitialFormData } from '@/services/travel-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription, // Correct import
} from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Eye, EyeOff, Copy, User, Phone, Mail, MapPin, CalendarIcon } from 'lucide-react';


const travelerSchema = z.object({
  prenom: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  nom: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  civIdx: z.string().refine(value => /^\d+$/.test(value), { message: 'Salutation is required.' }),
  dateNaissance: z.date({ required_error: 'Please select a birth date.' }),
  estEnfant: z.string(),
  email: z.string().email({ message: 'Invalid email address.' }),
  tel: z.string().min(10, { message: 'Phone number must be at least 10 characters.' }),
  adresse: z.object({
    ligne1: z.string().min(2, { message: 'Address line 1 must be at least 2 characters.' }),
    ligne2: z.string().optional(),
    codePostal: z.string().min(5, { message: 'Postal code must be at least 5 characters.' }),
    ville: z.string().min(2, { message: 'City must be at least 2 characters.' }),
    pays: z.string().min(2, { message: 'Country must be at least 2 characters.' }),
  }),
  passeport: z.object({
    numero: z.string().min(5, { message: 'Passport number must be at least 5 characters.' }),
    pays: z.string().min(2, { message: 'Issuing country must be at least 2 characters.' }),
    dateDelivrance: z.date({ required_error: 'Please select an issue date.' }),
    dateExpiration: z.date({ required_error: 'Please select an expiration date.' }),
    visa: z.string().optional(),
  }),
  assurance: z.object({
    shantiAnnulation: z.boolean().default(false),
    shantiComplementaire: z.boolean().default(false),
    shantiMultirisque: z.boolean().default(false),
    refused: z.boolean().default(false),
    autre: z.object({
      compagnie: z.string().optional(),
      contrat: z.string().optional(),
      telephone: z.string().optional(),
    }).optional(),
  }),
  remarques: z.string().optional(),
  gdprConsent: z.boolean().default(false),
});

const emergencyContactSchema = z.object({
  prenom: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  nom: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  telephone: z.string().min(10, { message: 'Phone number must be at least 10 characters.' }),
});

const termsAndConditionsSchema = z.object({
  cgvAcceptees: z.boolean().default(false),
  contratAccepte: z.boolean().default(false),
});

const travelFormSchema = z.object({
  travelers: z.array(travelerSchema),
  urgence: emergencyContactSchema,
  conditions: termsAndConditionsSchema,
  iamNom: z.string().min(2, { message: 'Full name signature must be at least 2 characters.' }),
});

type TravelFormValues = z.infer<typeof travelFormSchema>;

interface TravelFormProps {
  initialFormData: InitialFormData;
}

const TravelForm: React.FC<TravelFormProps> = ({ initialFormData }) => {
  const { nombreVoyageurs, prenom, nom, referenceVoyage, dateArrivee, dateDepart, nombreEnfants } = initialFormData;
  const [showInsuranceDetails, setShowInsuranceDetails] = useState(Array(nombreVoyageurs).fill(false));
  const [formData, setFormData] = useState<TravelFormValues>({
    travelers: Array(nombreVoyageurs).fill({
      prenom: '',
      nom: '',
      civIdx: '1',
      dateNaissance: new Date(),
      estEnfant: 'adult',
      email: '',
      tel: '',
      adresse: {
        ligne1: '',
        ligne2: '',
        codePostal: '',
        ville: '',
        pays: '',
      },
      passeport: {
        numero: '',
        pays: '',
        dateDelivrance: new Date(),
        dateExpiration: new Date(),
        visa: '',
      },
      assurance: {
        shantiAnnulation: false,
        shantiComplementaire: false,
        shantiMultirisque: false,
        refused: false,
        autre: {
          compagnie: '',
          contrat: '',
          telephone: '',
        },
      },
      remarques: '',
      gdprConsent: false,
    }),
    urgence: {
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
    },
    conditions: {
      cgvAcceptees: false,
      contratAccepte: false,
    },
    iamNom: '',
  });

  const form = useForm<TravelFormValues>({
    resolver: zodResolver(travelFormSchema),
    defaultValues: {
      travelers: Array(nombreVoyageurs).fill({
        prenom: '',
        nom: '',
        civIdx: '1',
        dateNaissance: new Date(),
        estEnfant: 'adult',
        email: '',
        tel: '',
        adresse: {
          ligne1: '',
          ligne2: '',
          codePostal: '',
          ville: '',
          pays: '',
        },
        passeport: {
          numero: '',
          pays: '',
          dateDelivrance: new Date(),
          dateExpiration: new Date(),
          visa: '',
        },
        assurance: {
          shantiAnnulation: false,
          shantiComplementaire: false,
          shantiMultirisque: false,
          refused: false,
          autre: {
            compagnie: '',
            contrat: '',
            telephone: '',
          },
        },
        remarques: '',
        gdprConsent: false,
      }),
      urgence: {
        prenom: '',
        nom: '',
        email: '',
        telephone: '',
      },
      conditions: {
        cgvAcceptees: false,
        contratAccepte: false,
      },
      iamNom: '',
    },
    mode: 'onChange',
  });

  const [showAddress, setShowAddress] = useState(Array(nombreVoyageurs).fill(false));
  const [showPassport, setShowPassport] = useState(Array(nombreVoyageurs).fill(false));
  const [showInsurance, setShowInsurance] = useState(Array(nombreVoyageurs).fill(false));
  const [showEmergencyContact, setShowEmergencyContact] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const toggleSectionVisibility = (section: string, index: number) => {
    switch (section) {
      case 'address':
        const newShowAddress = [...showAddress];
        newShowAddress[index] = !newShowAddress[index];
        setShowAddress(newShowAddress);
        break;
      case 'passport':
        const newShowPassport = [...showPassport];
        newShowPassport[index] = !newShowPassport[index];
        setShowPassport(newShowPassport);
        break;
      case 'insurance':
           const newShowInsurance = [...showInsurance];
           newShowInsurance[index] = !newShowInsurance[index];
           setShowInsurance(newShowInsurance);
        const newShowInsuranceDetails = [...showInsuranceDetails];
        newShowInsuranceDetails[index] = false;
        setShowInsuranceDetails(newShowInsuranceDetails);
        break;
      case 'emergencyContact':
        setShowEmergencyContact(!showEmergencyContact);
        break;
      case 'terms':
        setShowTerms(!showTerms);
        break;
      default:
        break;
    }
  };

  const handleSubmit = (values: TravelFormValues) => {
    console.log('Form submitted:', values);
  };

  const copyAddressToAll = (index: number) => {
     const firstTravelerAddress = form.getValues(`travelers.${0}.adresse`);
    form.setValue(`travelers.${index}.adresse`, firstTravelerAddress);
  };

  const copyPassportToAll = (index: number) => {
    const firstTravelerPassport = form.getValues(`travelers.${0}.passeport`);
     form.setValue(`travelers.${index}.passeport`, firstTravelerPassport);
  };

  const copyInsuranceToAll = (index: number) => {
     const firstTravelerInsurance = form.getValues(`travelers.${0}.assurance`);
      form.setValue(`travelers.${index}.assurance`, firstTravelerInsurance);
   };

  React.useEffect(() => {
    form.setValue('iamNom', `${prenom} ${nom}`);
  }, [prenom, nom, form.setValue]);

  return (
    <Card className="w-[90%] md:w-[900px]">
      <CardHeader>
        <CardTitle>Complete Travel Form</CardTitle>
        <CardDescription>
          Provide detailed information for each traveler.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
         <Card className="mb-4">
          <CardHeader>
            <CardTitle>Votre commande</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              {prenom} {nom}
              <br />
              Référence de voyage: {referenceVoyage}
              <br />
              Nombre de voyageurs: {nombreVoyageurs}
              <br />
              Dont : {nombreEnfants} enfants
              <br />
              Date d'arrivée prévue: {dateArrivee ? format(dateArrivee, 'dd/MM/yyyy') : ''}
              <br />
              Date de départ prévue: {dateDepart ? format(dateDepart, 'dd/MM/yyyy') : ''}
              <br />
              <br />
              RECAPITULATIF DES PRESTATIONS :
              <br />
              <br />
              Prix total du voyage
              <br />
              8 412,00€
            </div>
          </CardContent>
        </Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-4">

            <Button type="button" onClick={() => toggleSectionVisibility('emergencyContact',0)}>
              {showEmergencyContact ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
              {showEmergencyContact ? 'Hide Emergency Contact' : 'Show Emergency Contact'}
            </Button>
            {showEmergencyContact && (
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle>Emergency Contact Information</CardTitle>
                  <CardDescription>
                    Enter details for the emergency contact.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <FormField
                    control={form.control}
                    name="urgence.prenom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="First Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.nom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Last Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.telephone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}
            <FormField
              control={form.control}
              name="iamNom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name Signature</FormLabel>
                  <FormControl>
                    <Input placeholder="Full Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {Array.from({ length: nombreVoyageurs }).map((_, index) => (
              <Card key={index} className="mb-4">
                <CardHeader>
                  <CardTitle>Traveler {index + 1}</CardTitle>
                  <CardDescription>
                    Enter traveler details.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <FormField
                    control={form.control}
                    name={`travelers.${index}.prenom` as const}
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
                    name={`travelers.${index}.nom` as const}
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
                    name={`travelers.${index}.civIdx` as const}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Salutation</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                    name={`travelers.${index}.dateNaissance` as const}
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Birth Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={'outline'}
                                className={cn(
                                  'w-[240px] pl-3 text-left font-normal',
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
                              disabled={false}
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
                    name={`travelers.${index}.estEnfant` as const}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adult/Child</FormLabel>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="adult" id={`adult-${index}`} />
                              <Label htmlFor={`adult-${index}`}>Adult</Label>
                            </div>
                          </FormControl>
                          <FormControl>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="child" id={`child-${index}`} />
                              <Label htmlFor={`child-${index}`}>Child</Label>
                            </div>
                          </FormControl>
                        </RadioGroup>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`travelers.${index}.email` as const}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`travelers.${index}.tel` as const}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <Button type="button" onClick={() => toggleSectionVisibility('address', index)}>
                    {showAddress[index] ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                    {showAddress[index] ? 'Hide Address' : 'Show Address'}
                     {nombreVoyageurs > 1 && (
                       <Button variant="secondary" size="sm" onClick={() => copyAddressToAll(index)}>
                         <Copy className="mr-2 h-4 w-4" />
                         Copy Address from Traveler 1
                       </Button>
                     )}
                  </Button>
                  {showAddress[index] && (
                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle>Address Information</CardTitle>
                        <CardDescription>
                          Enter address details for traveler {index + 1}.
                        </CardDescription>

                      </CardHeader>
                      <CardContent className="grid gap-4">

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.adresse.ligne1` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address Line 1</FormLabel>
                              <FormControl>
                                <Input placeholder="Address Line 1" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.adresse.ligne2` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address Line 2</FormLabel>
                              <FormControl>
                                <Input placeholder="Address Line 2" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.adresse.codePostal` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Postal Code</FormLabel>
                              <FormControl>
                                <Input placeholder="Postal Code" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.adresse.ville` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input placeholder="City" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.adresse.pays` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country</FormLabel>
                              <FormControl>
                                <Input placeholder="Country" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  <Button type="button" onClick={() => toggleSectionVisibility('passport', index)}>
                    {showPassport[index] ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                    {showPassport[index] ? 'Hide Passport' : 'Show Passport'}
                    {nombreVoyageurs > 1 && (
                      <Button variant="secondary" size="sm" onClick={() => copyPassportToAll(index)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Passport from Traveler 1
                      </Button>
                    )}
                  </Button>
                  {showPassport[index] && (
                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle>Passport Information</CardTitle>
                        <CardDescription>
                          Enter passport details for traveler {index + 1}.
                        </CardDescription>

                      </CardHeader>
                      <CardContent className="grid gap-4">

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.passeport.numero` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Passport Number</FormLabel>
                              <FormControl>
                                <Input placeholder="Passport Number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.passeport.pays` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Issuing Country</FormLabel>
                              <FormControl>
                                <Input placeholder="Issuing Country" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.passeport.dateDelivrance` as const}
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Issue Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={'outline'}
                                      className={cn(
                                        'w-[240px] pl-3 text-left font-normal',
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
                                    disabled={false}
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
                          name={`travelers.${index}.passeport.dateExpiration` as const}
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Expiration Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={'outline'}
                                      className={cn(
                                        'w-[240px] pl-3 text-left font-normal',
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
                                    disabled={false}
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
                          name={`travelers.${index}.passeport.visa` as const}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Visa Number</FormLabel>
                              <FormControl>
                                <Input placeholder="Visa Number" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}
                  <Button type="button" onClick={() => toggleSectionVisibility('insurance',index)}>
                    {showInsurance[index] ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                    {showInsurance[index] ? 'Hide Insurance' : 'Show Insurance'}
                     {nombreVoyageurs > 1 && (
                       <Button variant="secondary" size="sm" onClick={() => copyInsuranceToAll(index)}>
                         <Copy className="mr-2 h-4 w-4" />
                         Copy Insurance from Traveler 1
                       </Button>
                     )}
                  </Button>
                  {showInsurance[index] && (
                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle>Insurance Information</CardTitle>
                        <CardDescription>
                          Select insurance options for traveler {index + 1}.
                        </CardDescription>

                      </CardHeader>
                      <CardContent className="grid gap-4">
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.assurance.shantiAnnulation` as const}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-sm">Cancellation Insurance</FormLabel>
                                  <FormDescription>
                                    Cover your expenses in case of cancellation.
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.assurance.shantiComplementaire` as const}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-sm">Complementary Insurance</FormLabel>
                                  <FormDescription>
                                    Additional coverage for your trip.
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.assurance.shantiMultirisque` as const}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-sm">Multi-risk Insurance</FormLabel>
                                  <FormDescription>
                                    Comprehensive coverage for various risks.
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.assurance.refused` as const}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-sm">Insurance Refusal</FormLabel>
                                  <FormDescription>
                                    Select if you refuse the insurance options.
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={(checked) => {
                                       const newShowInsuranceDetails = [...showInsuranceDetails];
                                      newShowInsuranceDetails[index] = checked;
                                      setShowInsuranceDetails(newShowInsuranceDetails);
                                      field.onChange(checked);
                                    }}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          {showInsuranceDetails[index] && (
                            <>
                              <FormField
                                control={form.control}
                                name={`travelers.${index}.assurance.autre.compagnie` as const}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Alternative Insurance Company</FormLabel>
                                    <FormControl>
                                      <Input placeholder="Insurance Company" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`travelers.${index}.assurance.autre.contrat` as const}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Alternative Insurance Contract</FormLabel>
                                    <FormControl>
                                      <Input placeholder="Insurance Contract" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`travelers.${index}.assurance.autre.telephone` as const}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Alternative Insurance Phone</FormLabel>
                                    <FormControl>
                                      <Input placeholder="Insurance Phone" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </>
                          )}
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            ))}
            <Button type="button" onClick={() => toggleSectionVisibility('emergencyContact',0)}>
              {showEmergencyContact ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
              {showEmergencyContact ? 'Hide Emergency Contact' : 'Show Emergency Contact'}
            </Button>
            {showEmergencyContact && (
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle>Emergency Contact Information</CardTitle>
                  <CardDescription>
                    Enter details for the emergency contact.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <FormField
                    control={form.control}
                    name="urgence.prenom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="First Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.nom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Last Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgence.telephone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}
            <FormField
              control={form.control}
              name="iamNom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name Signature</FormLabel>
                  <FormControl>
                    <Input placeholder="Full Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="button" onClick={() => toggleSectionVisibility('terms',0)}>
              {showTerms ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
              {showTerms ? 'Hide Terms' : 'Show Terms'}
            </Button>
            {showTerms && (
              <Card className="mb-4">
                <CardHeader>
                  <CardTitle>Terms and Conditions</CardTitle>
                  <CardDescription>
                    Please accept the terms and conditions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <FormField
                    control={form.control}
                    name="conditions.cgvAcceptees"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm">Accept Terms and Conditions</FormLabel>
                          <FormDescription>
                            I agree to the terms and conditions.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="conditions.contratAccepte"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm">Accept Contract</FormLabel>
                          <FormDescription>
                            I agree to the terms of the contract.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default TravelForm;
