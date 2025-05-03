
'use client';

import React, { useState } from 'react';
import { useForm, FormProvider, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { InitialFormData, travelFormSchema, TravelFormValues, TravelerInfo } from '@/lib/form-schemas'; // Import schemas and types
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import SignatureSection from './SignatureSection'; // Import the new SignatureSection
import OrderSummaryCard from './OrderSummaryCard'; // Correct import path
import { submitTravelForm } from '@/services/travel-form'; // Updated import if needed
import { generateTravelFormHtml } from '@/lib/html-generator'; // Import HTML generator
import { useRouter } from 'next/navigation'; // Import useRouter
import { Loader2 } from 'lucide-react'; // Import Loader icon

interface TravelFormProps {
  initialFormData: InitialFormData;
  onGoBack: () => void;
}

// Define the structure of the payload sent to the webhook
interface WebhookPayload {
  formData: TravelFormValues & InitialFormData; // Use the combined type here
  htmlContent: string;
}

const TravelForm: React.FC<TravelFormProps> = ({ initialFormData, onGoBack }) => {
  const { nombreVoyageurs, nombreEnfants } = initialFormData;
  const { toast } = useToast();
  const router = useRouter(); // Initialize router

  const [showPreview, setShowPreview] = useState(false); // State to control preview visibility
  const [previewHtml, setPreviewHtml] = useState<string | null>(null); // State to store generated HTML
  const [webhookPayload, setWebhookPayload] = useState<WebhookPayload | null>(null); // State to store payload for final submission
  const [isSubmitting, setIsSubmitting] = useState(false); // State for loading indicator during final submission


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
      gdprConsent: false, // Added default value inside assurance
    },
    // gdprConsent moved inside assurance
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
      return { ...travelerData, prenom: initialFormData.prenom || '', nom: initialFormData.nom || '', estEnfant: 'adult' };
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

  const handleValidSubmit = async (values: TravelFormValues) => {
    console.log('Formulaire soumis (prévisualisation) :', values);

    // Combine initialFormData with the rest of the form values for submission
    // Ensure dates are Date objects before formatting
    const getValidDate = (date: any): Date | undefined => {
        if (date instanceof Date && !isNaN(date.getTime())) {
            return date;
        }
        if (typeof date === 'string') {
            try {
                const parsed = new Date(date);
                if (!isNaN(parsed.getTime())) {
                    return parsed;
                }
            } catch {
                // ignore parsing errors
            }
        }
        return undefined;
    };

    const submissionData = {
        ...initialFormData, // Spread the initial data received from props
        ...values, // Spread the data collected in this form
        // Convert dates back to ISO strings for API/Webhook
        dateArrivee: getValidDate(initialFormData.dateArrivee)?.toISOString(),
        dateDepart: getValidDate(initialFormData.dateDepart)?.toISOString(),
        travelers: values.travelers.map(traveler => ({
            ...traveler,
            dateNaissance: getValidDate(traveler.dateNaissance)?.toISOString(),
            passeport: {
                ...traveler.passeport,
                dateDelivrance: getValidDate(traveler.passeport.dateDelivrance)?.toISOString(),
                dateExpiration: getValidDate(traveler.passeport.dateExpiration)?.toISOString(),
            },
            assurance: { // Ensure assurance object is included
              ...traveler.assurance
            }
        }))
    };


    // Generate HTML for PDF preview
    const generatedHtml = generateTravelFormHtml(submissionData as CombinedTravelData); // Cast to ensure type compatibility
    console.log('HTML généré pour la prévisualisation');

    // Prepare payload for webhook (store it for later confirmation)
    const payload: WebhookPayload = {
      formData: submissionData as TravelFormValues & InitialFormData, // Assert the type here
      htmlContent: generatedHtml,
    };

    setWebhookPayload(payload); // Store the payload
    setPreviewHtml(generatedHtml); // Store the HTML for preview
    setShowPreview(true); // Show the preview screen
  };

  const handleInvalidSubmit = (errors: FieldErrors<TravelFormValues>) => {
      console.error('Validation Errors:', errors);
      let messages: string[] = [];

      // Function to recursively extract messages
      function extractMessages(obj: any, path: string = ''): void {
          if (!obj) return;
          if (obj.message && typeof obj.message === 'string') {
               // Make field names more readable in the path
               let readablePath = path;
               const travelerMatch = path.match(/^travelers\.(\d+)/);
               if (travelerMatch && travelerMatch[1]) {
                   const travelerIndex = parseInt(travelerMatch[1], 10);
                   if (!isNaN(travelerIndex)) { // Check if parsing was successful
                      readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur ${travelerIndex + 1}`);
                   } else {
                      readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur (Index Invalide: ${travelerMatch[1]})`); // Fallback with index
                   }
               }
               readablePath = readablePath
                  .replace(/\.urgence\./, ' > Contact Urgence > ') // Add spaces
                  .replace(/\.conditions\./, ' > Conditions > ') // Add spaces
                  .replace(/\.adresse\./, ' > Adresse > ') // Add spaces
                  .replace(/\.passeport\./, ' > Passeport > ') // Add spaces
                  .replace(/\.assurance\.autre\./, ' > Assurance > Autre > ') // Add spaces for nested
                  .replace(/\.assurance\./, ' > Assurance > ') // Add spaces
                  .replace(/\./g, ' > '); // Replace remaining dots with arrows


              messages.push(`${readablePath}: ${obj.message}`);
          } else if (typeof obj === 'object') { // Recurse only for objects
              Object.keys(obj).forEach(key => {
                   // Skip internal react-hook-form properties or non-error objects
                   if (key === 'ref' || key === 'type' || !obj[key] || typeof obj[key] !== 'object') return;
                   const newPath = path ? `${path}.${key}` : key;
                   extractMessages(obj[key], newPath);
              });
           }
       }

      extractMessages(errors);

      toast({
        title: 'Erreurs de validation', // Updated to sentence case
        description: (
           <ul className="list-disc pl-5 mt-2 max-h-40 overflow-y-auto"> {/* Added scroll */}
             {messages.slice(0, 10).map((msg, i) => <li key={i}>{msg}</li>)} {/* Show more errors */}
             {messages.length > 10 && <li>Et {messages.length - 10} autres erreurs...</li>}
           </ul>
         ),
        variant: 'destructive',
        duration: 15000 // Increase duration significantly
      });
    };


  const handleConfirmSubmit = async () => {
     if (!webhookPayload) {
       toast({
         title: 'Erreur',
         description: 'Impossible de trouver les données à soumettre.',
         variant: 'destructive',
       });
       return;
     }

     setIsSubmitting(true); // Show loading state

     try {
         // Use the updated submitTravelForm which now handles webhook sending
         const result = await submitTravelForm(webhookPayload);
         console.log("Résultat du Webhook:", result);
         toast({
             title: 'Formulaire soumis', // Updated to sentence case
             description: result.message || 'Vos informations de voyage ont été soumises avec succès.',
             variant: 'default',
             duration: 5000, // Standard duration for success
         });
         // Optionally redirect or clear form here after successful submission
         // e.g., router.push('/merci');
         setShowPreview(false); // Hide preview after successful submission
         setPreviewHtml(null);
         setWebhookPayload(null);
         // Maybe redirect to a thank you page or back home
         // router.push('/');
     } catch (error: any) {
         console.error("Erreur de Soumission:", error);
         toast({
             title: 'Échec de la soumission', // Updated to sentence case
             description: error.message || 'Une erreur s\'est produite lors de la soumission de votre formulaire. Veuillez réessayer.',
             variant: 'destructive',
             duration: 10000, // Longer duration for error
         });
     } finally {
        setIsSubmitting(false); // Hide loading state
     }
   };


  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg my-6">
      <CardHeader>
        <CardTitle className="text-foreground">
           {showPreview ? 'Prévisualisation du document' : 'Formulaire de voyage complet'} {/* Updated to sentence case */}
        </CardTitle>
         {!showPreview && (
            <CardDescription>
               NOMS ET PRENOMS COMPLETS DES VOYAGEURS
               <br />
               IMPORTANT : LES INFORMATIONS (NOM, PRÉNOM, NATIONALITÉ, DATE DE NAISSANCE) DOIVENT ÊTRE CELLES FIGURANT SUR LE PASSEPORT UTILISÉ POUR REALISER LE VOYAGE.
            </CardDescription>
         )}
         {showPreview && (
             <CardDescription>
                Vérifiez les informations ci-dessous avant de confirmer la soumission.
             </CardDescription>
          )}
      </CardHeader>
      <CardContent className="grid gap-6">
        {/* Show Preview or Form */}
        {showPreview && previewHtml ? (
            <div className="space-y-6">
                {/* HTML Preview */}
                 <div
                    className="border rounded-md p-4 bg-muted/10 overflow-auto max-h-[60vh]"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                 />
                {/* Preview Action Buttons */}
                 <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-border gap-4 sm:gap-0">
                    <Button variant="outline" onClick={() => setShowPreview(false)} disabled={isSubmitting}>
                       Retour à la modification
                    </Button>
                    <Button
                      onClick={handleConfirmSubmit}
                      disabled={isSubmitting}
                      variant="default" // Ensure primary variant is used
                    >
                       {isSubmitting ? (
                         <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           Soumission...
                         </>
                       ) : (
                         'Confirmer et soumettre' // Updated to sentence case
                       )}
                     </Button>
                 </div>
            </div>
        ) : (
          <>
            {/* Order Summary Card */}
            <OrderSummaryCard initialFormData={initialFormData} />

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(handleValidSubmit, handleInvalidSubmit)} className="grid gap-6">
                {/* Traveler Sections */}
                {Array.from({ length: nombreVoyageurs }).map((_, index) => (
                  <TravelerInfoSection key={index} index={index} form={form} numberOfTravelers={nombreVoyageurs} />
                ))}

                {/* Emergency Contact Section */}
                <EmergencyContactSection form={form} />

                {/* Signature Section */}
                <SignatureSection form={form} />

                {/* Terms and Conditions Section - Always Displayed */}
                <TermsAndConditionsSection form={form} />

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row justify-end items-center mt-6 pt-4 border-t border-border gap-4">
                   <Button type="submit" variant="default">
                       {form.formState.isSubmitting ? 'Traitement...' : 'Prévisualiser et soumettre'} {/* Updated to sentence case */}
                    </Button>
                 </div>
              </form>
            </FormProvider>
          </>
        )}
      </CardContent>
    </Card>
  );
};


type CombinedTravelData = InitialFormData & TravelFormValues;

export default TravelForm;
