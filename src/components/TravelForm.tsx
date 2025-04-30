
'use client';

import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { InitialFormData, travelFormSchema, TravelFormValues, TravelerInfo } from '@/lib/form-schemas'; // Import schemas and types
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
import { submitTravelForm } from '@/services/travel-form'; // Updated import if needed
import { generateTravelFormHtml } from '@/lib/html-generator'; // Import HTML generator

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
    estEnfant: 'adult', // Default to adult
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

  // Calculate number of adults
  const numAdults = nombreVoyageurs - (nombreEnfants || 0); // Ensure nombreEnfants is treated as 0 if undefined/null

  // Create default traveler array, setting first traveler's name and preselecting age category
  const defaultTravelers = Array.from({ length: nombreVoyageurs }, (_, index) => {
    // Determine if the traveler slot should default to child based on counts
    // Travelers are filled with adults first, then children
    const isAdult = index < numAdults;
    const travelerData = {
      ...defaultTraveler,
      estEnfant: isAdult ? 'adult' : 'child', // Preselect based on calculation
    };
    if (index === 0) {
      // First traveler is always the lead booker (adult) and gets pre-filled names
      return { ...travelerData, prenom: prenom || '', nom: nom || '', estEnfant: 'adult' };
    }
    return travelerData;
  });


  const form = useForm<TravelFormValues>({
    resolver: zodResolver(travelFormSchema),
    defaultValues: {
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

  React.useEffect(() => {
    // Pre-fill signature with the first traveler's name from initial data
    form.setValue('iamNom', `${initialFormData.prenom || ''} ${initialFormData.nom || ''}`);

  }, [initialFormData.prenom, initialFormData.nom, form]); // Depend on initial data props

  const handleSubmit = async (values: TravelFormValues) => {
    console.log('Form submitted:', values);

    // Combine initialFormData with the rest of the form values for submission
    const submissionData = {
      ...initialFormData, // Spread the initial data received from props
      ...values, // Spread the data collected in this form
      // Convert dates back to ISO strings for API/Webhook if necessary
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

    // Generate HTML for PDF
    const generatedHtml = generateTravelFormHtml(submissionData);
    console.log('Generated HTML:', generatedHtml);

    // Prepare payload for webhook
    const webhookPayload = {
      formData: submissionData,
      htmlContent: generatedHtml,
    };

    try {
        // Use the updated submitTravelForm which now handles webhook sending
        const result = await submitTravelForm(webhookPayload);
        console.log("Webhook Result:", result);
        toast({
            title: 'Form Submitted',
            description: result.message || 'Your travel information has been submitted successfully.',
            variant: 'default',
        });
        // Optionally redirect or clear form here after successful submission
        // e.g., router.push('/thank-you');
    } catch (error: any) {
        console.error("Submission Error:", error);
        toast({
            title: 'Submission Failed',
            description: error.message || 'There was an error submitting your form. Please try again.',
            variant: 'destructive',
        });
    }
  };

  const handleCancel = () => {
    onGoBack(); // Use the provided handler to go back to the initial form/page
    toast({
      title: 'Form Cancelled',
      description: 'You have cancelled the travel form.',
      variant: 'destructive'
    });
  };

  const handleReset = () => {
    // Reset with recalculated default values including preselected age categories
     const recalculatedDefaultTravelers = Array.from({ length: nombreVoyageurs }, (_, index) => {
        const isAdult = index < numAdults;
        const travelerData = {
          ...defaultTraveler,
          estEnfant: isAdult ? 'adult' : 'child',
        };
        if (index === 0) {
          return { ...travelerData, prenom: prenom || '', nom: nom || '', estEnfant: 'adult' };
        }
        return travelerData;
      });

      form.reset({
        travelers: recalculatedDefaultTravelers,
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
         iamNom: `${initialFormData.prenom || ''} ${initialFormData.nom || ''}`, // Re-apply signature
       });

    toast({
      title: "Form Reset",
      description: "All fields have been cleared to their defaults.",
      variant: 'default'
    });
  };


  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg my-6">
      <CardHeader>
        <CardTitle className="text-primary">Complete Travel Form</CardTitle>
        <CardDescription>
          Provide detailed information for each traveler.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {/* Order Summary Card */}
        <Card className="mb-4 bg-secondary rounded-md shadow">
          <CardHeader>
            <CardTitle>Your Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm p-4 pt-0">
            <div><strong>Lead Booker:</strong> {prenom} {nom}</div>
            <div><strong>Booking Reference:</strong> {referenceVoyage}</div>
            <div><strong>Travelers:</strong> {nombreVoyageurs} (including {nombreEnfants || 0} children)</div>
            <div><strong>Arrival:</strong> {dateArrivee ? format(dateArrivee, 'PPP') : 'N/A'}</div>
            <div><strong>Departure:</strong> {dateDepart ? format(dateDepart, 'PPP') : 'N/A'}</div>
          </CardContent>
        </Card>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid gap-6">
            {/* Traveler Sections */}
            {Array.from({ length: nombreVoyageurs }).map((_, index) => (
              <TravelerInfoSection key={index} index={index} form={form} numberOfTravelers={nombreVoyageurs} />
            ))}

            {/* Emergency Contact Section */}
            <EmergencyContactSection form={form} />

            {/* Signature Field */}
             <Card className="mb-6 border border-border shadow-md rounded-lg">
               <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
                 <CardTitle className="text-lg font-semibold">Signature</CardTitle>
                  <CardDescription>
                    Please sign by typing your full name.
                 </CardDescription>
               </CardHeader>
               <CardContent className="p-6">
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
                </CardContent>
             </Card>


            {/* Terms and Conditions Section - Always Displayed */}
            <TermsAndConditionsSection form={form} />

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-border gap-4 sm:gap-0">
              <Button variant="outline" onClick={onGoBack} type="button">
                Go Back
              </Button>
              <div className="flex flex-wrap gap-2">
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
