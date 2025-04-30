'use client';

import React, { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { InitialFormData, travelFormSchema, TravelFormValues, TravelerInfo } from '@/lib/form-schemas'; // Import schemas and types
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';

interface TravelFormProps {
  initialFormData: InitialFormData;
  onGoBack: () => void;
}

const TravelForm: React.FC<TravelFormProps> = ({ initialFormData, onGoBack }) => {
  const { nombreVoyageurs, prenom, nom, referenceVoyage, dateArrivee, dateDepart, nombreEnfants } = initialFormData;
  const { toast } = useToast();

  const defaultTraveler: Omit<TravelerInfo, 'id'> = {
    prenom: '',
    nom: '',
    civIdx: '1', // Default to Mr.
    dateNaissance: new Date(new Date().setFullYear(new Date().getFullYear() - 30)), // Default to 30 years ago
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
      dateDelivrance: new Date(new Date().setFullYear(new Date().getFullYear() - 2)), // Default issue date 2 years ago
      dateExpiration: new Date(new Date().setFullYear(new Date().getFullYear() + 8)), // Default expiry 8 years from now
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
      remarques: '',
    },
    gdprConsent: false,
  };

  // Create default traveler array, setting first traveler's name
  const defaultTravelers = Array.from({ length: nombreVoyageurs }, (_, index) => {
    if (index === 0) {
      return { ...defaultTraveler, prenom: prenom || '', nom: nom || '' };
    }
    return { ...defaultTraveler };
  });

  const form = useForm<TravelFormValues>({
    resolver: zodResolver(travelFormSchema),
    defaultValues: {
      // Include initial form data fields if they are part of the final schema
      // prenom: initialFormData.prenom,
      // nom: initialFormData.nom,
      // referenceVoyage: initialFormData.referenceVoyage,
      // nombreVoyageurs: initialFormData.nombreVoyageurs,
      // nombreEnfants: initialFormData.nombreEnfants,
      // dateArrivee: initialFormData.dateArrivee,
      // dateDepart: initialFormData.dateDepart,
      travelers: defaultTravelers,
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
    mode: 'onChange', // Validate on change
  });

  useEffect(() => {
    // Pre-fill signature with the first traveler's name from initial data
    form.setValue('iamNom', `${initialFormData.prenom || ''} ${initialFormData.nom || ''}`);
    // Pre-fill first traveler's name if not already set by defaultValues logic
     if (form.getValues('travelers.0.prenom') === '' && initialFormData.prenom) {
       form.setValue('travelers.0.prenom', initialFormData.prenom);
     }
     if (form.getValues('travelers.0.nom') === '' && initialFormData.nom) {
        form.setValue('travelers.0.nom', initialFormData.nom);
      }

  }, [initialFormData.prenom, initialFormData.nom, form]); // Depend on initial data props

  const handleSubmit = (values: TravelFormValues) => {
    console.log('Form submitted:', values);
    // Combine initialFormData with the rest of the form values if needed for submission
    const submissionData = {
        ...initialFormData, // Spread the initial data received from props
        ...values, // Spread the data collected in this form
         // Convert dates back to ISO strings for API if necessary
         dateArrivee: initialFormData.dateArrivee ? format(initialFormData.dateArrivee, 'yyyy-MM-dd') : undefined,
         dateDepart: initialFormData.dateDepart ? format(initialFormData.dateDepart, 'yyyy-MM-dd') : undefined,
          travelers: values.travelers.map(traveler => ({
           ...traveler,
           dateNaissance: format(traveler.dateNaissance, 'yyyy-MM-dd'),
           passeport: {
             ...traveler.passeport,
             dateDelivrance: format(traveler.passeport.dateDelivrance, 'yyyy-MM-dd'),
             dateExpiration: format(traveler.passeport.dateExpiration, 'yyyy-MM-dd'),
           }
         }))
      };
    console.log('Complete submission data:', submissionData);
    toast({
      title: 'Form Submitted',
      description: 'Your travel information has been submitted.',
      variant: 'default',
    });
    // Here you would typically send `submissionData` to your API
    // submitTravelForm(submissionData);
  };

   const handleCancel = () => {
     onGoBack(); // Use the provided handler
     toast({
       title: 'Form Cancelled',
       description: 'You have cancelled the travel form.',
       variant: 'destructive'
     });
   };

   const handleReset = () => {
     form.reset(); // Reset the form to default values
     // Re-apply the initial signature name after reset
     form.setValue('iamNom', `${initialFormData.prenom || ''} ${initialFormData.nom || ''}`);
     toast({
        title: "Form Reset",
        description: "All fields have been cleared.",
        variant: 'default'
      });
   };

  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg">
      <CardHeader>
        <CardTitle className="text-primary">Complete Travel Form</CardTitle>
        <CardDescription>
          Provide detailed information for each traveler.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
         <Card className="mb-4 bg-secondary rounded-md shadow">
          <CardHeader>
            <CardTitle>Your Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div><strong>Lead Booker:</strong> {prenom} {nom}</div>
            <div><strong>Booking Reference:</strong> {referenceVoyage}</div>
            <div><strong>Travelers:</strong> {nombreVoyageurs} (including {nombreEnfants} children)</div>
            <div><strong>Arrival:</strong> {dateArrivee ? format(dateArrivee, 'PPP') : 'N/A'}</div>
            <div><strong>Departure:</strong> {dateDepart ? format(dateDepart, 'PPP') : 'N/A'}</div>
            <div className="pt-2">
              <h4 className="font-semibold">SERVICE SUMMARY:</h4>
               {/* Add dynamic service details here if available */}
               <p>Example Service 1</p>
               <p>Example Service 2</p>
            </div>
             <div className="pt-2 font-bold text-lg text-primary">
               Total Travel Price: €8,412.00 {/* Example Price */}
             </div>
          </CardContent>
        </Card>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-6">
             {/* Traveler Sections */}
             {Array.from({ length: nombreVoyageurs }).map((_, index) => (
                <TravelerInfoSection key={index} index={index} form={form} numberOfTravelers={nombreVoyageurs}/>
            ))}

            {/* Emergency Contact Section */}
            <EmergencyContactSection form={form} />

             {/* Signature Field */}
            <FormField
              control={form.control}
              name="iamNom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name Signature</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your full name as signature" {...field} className="border-input focus:border-primary ring-offset-background focus:ring-primary" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Terms and Conditions Section */}
            <TermsAndConditionsSection form={form} />

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-border">
               <Button variant="outline" onClick={onGoBack} type="button">
                 Go Back
               </Button>
               <div className="flex gap-2">
                 <Button variant="destructive" onClick={handleCancel} type="button">
                   Cancel
                 </Button>
                 <Button type="button" variant="ghost" onClick={handleReset}>
                   Reset Form
                 </Button>
                 <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={!form.formState.isValid || form.formState.isSubmitting}>
                   {form.formState.isSubmitting ? 'Submitting...' : 'Submit Information'}
                 </Button>
               </div>
            </div>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
};

export default TravelForm;
