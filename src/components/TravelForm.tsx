
'use client';

import React, { useState } from 'react';
import { useForm, FormProvider, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
// Import travelFormSchema as value, others as types
import { travelFormSchema } from '@/lib/form-schemas';
import type { InitialFormData, TravelFormValues, TravelerInfo, CombinedTravelData as CombinedTravelDataType } from '@/lib/form-schemas';
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import SignatureSection from './SignatureSection'; // Import the new SignatureSection
import OrderSummaryCard from '@/components/OrderSummaryCard'; // Correct import path
import { submitTravelForm } from '@/services/travel-form'; // For webhook
import { saveTravelFormData } from '@/services/supabaseService'; // For saving to DB
import { generateTravelFormHtml } from '@/lib/html-generator'; // Import HTML generator
import { useRouter } from 'next/navigation'; // Import useRouter
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'; // Import Loader, CheckCircle, AlertCircle icons
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // Import Alert components
import { isValid } from 'date-fns'; // Import isValid from date-fns

interface TravelFormProps {
  initialDataId: string; // Add ID prop
  initialFormData: InitialFormData;
  onGoBack: () => void;
}

// Define the structure of the payload for internal state and HTML generation
interface InternalPayload {
  formData: CombinedTravelDataType; // Use the specific type
  htmlContent: string;
}

// Define the structure expected by the webhook service
interface WebhookServicePayload {
  html: string;
  mailGuest: string;
  mailExpert: string;
}


const TravelForm: React.FC<TravelFormProps> = ({ initialDataId, initialFormData, onGoBack }) => {
  const { nombreVoyageurs, nombreEnfants, emailExpert } = initialFormData; // Destructure emailExpert
  const { toast } = useToast();
  const router = useRouter(); // Initialize router

  const [showPreview, setShowPreview] = useState(false); // State to control preview visibility
  const [previewHtml, setPreviewHtml] = useState<string | null>(null); // State to store generated HTML
  const [internalPayload, setInternalPayload] = useState<InternalPayload | null>(null); // State to store payload for preview and final submission data extraction
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle'); // State for submission status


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

   // Helper function to ensure dates are valid Date objects before use
    const getValidDate = (date: any): Date | undefined => {
        if (date instanceof Date && isValid(date)) {
            return date;
        }
        if (typeof date === 'string') {
            try {
                const parsed = new Date(date);
                if (isValid(parsed)) {
                    return parsed;
                }
            } catch {
                // ignore parsing errors
            }
        }
         if (typeof date === 'number') { // Handle timestamps
            try {
                const parsed = new Date(date);
                 if (isValid(parsed)) {
                    return parsed;
                 }
            } catch {
                 // ignore errors
            }
         }
        return undefined;
    };


  const handleValidSubmit = async (values: TravelFormValues) => {
    console.log('Formulaire soumis (prévisualisation) :', values);

    // Combine initialFormData with the rest of the form values for submission
    const submissionData: CombinedTravelDataType = {
        ...initialFormData, // Spread the initial data received from props
        ...values, // Spread the data collected in this form
        // Ensure dates are Date objects for HTML generator
        dateArrivee: getValidDate(initialFormData.dateArrivee),
        dateDepart: getValidDate(initialFormData.dateDepart),
        travelers: values.travelers.map(traveler => ({
            ...traveler,
            dateNaissance: getValidDate(traveler.dateNaissance),
            passeport: {
                ...traveler.passeport,
                dateDelivrance: getValidDate(traveler.passeport.dateDelivrance),
                dateExpiration: getValidDate(traveler.passeport.dateExpiration),
            },
            assurance: { // Ensure assurance object is included
              ...traveler.assurance
            }
        }))
    };


    // Generate HTML for PDF preview
    const generatedHtml = generateTravelFormHtml(submissionData); // Use the data with Date objects
    console.log('HTML généré pour la prévisualisation');

    // Prepare internal payload for preview and later webhook data extraction
    const payload: InternalPayload = {
      formData: submissionData,
      htmlContent: generatedHtml,
    };

    setInternalPayload(payload); // Store the internal payload
    setPreviewHtml(generatedHtml); // Store the HTML for preview
    setShowPreview(true); // Show the preview screen
    setSubmissionStatus('idle'); // Reset status when showing preview
  };

  const handleInvalidSubmit = (errors: FieldErrors<TravelFormValues>) => {
      console.error('Erreurs de validation détectées:', errors); // Log that errors were detected
      let messages: string[] = [];

      // Function to recursively extract messages from the errors object
       function extractMessages(obj: any, path: string = ''): void {
           if (!obj) return;

            // Check if the current obj is a traveler array error itself
            if (Array.isArray(obj) && path === 'travelers') {
                obj.forEach((item, index) => {
                    if (item && typeof item === 'object') {
                        extractMessages(item, `${path}.${index}`);
                    }
                });
                return;
            }

             // Base case: Found a message string directly on the object
            if (obj.message && typeof obj.message === 'string') {
                let readablePath = path;
                const travelerMatch = path.match(/^travelers\.(\d+)/);
                 if (travelerMatch?.[1]) { // Use optional chaining and check index 1
                    const travelerIndexString = travelerMatch[1];
                    const travelerIndex = parseInt(travelerIndexString, 10);
                     if (!isNaN(travelerIndex)) { // Check if parsing was successful
                         readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur ${travelerIndex + 1}`);
                     } else {
                          console.warn(`Invalid traveler index parsed: ${travelerIndexString}`);
                         readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur (Index Invalide: ${travelerMatch[1]})`); // Fallback
                     }
                 }
                 readablePath = readablePath
                   .replace(/\.urgence\./g, ' > Contact Urgence > ') // Use global replace
                   .replace(/\.conditions\./g, ' > Conditions > ')
                   .replace(/\.adresse\./g, ' > Adresse > ')
                   .replace(/\.passeport\./g, ' > Passeport > ')
                   .replace(/\.assurance\.autre\./g, ' > Assurance > Autre > ')
                   .replace(/\.assurance\./g, ' > Assurance > ')
                   .replace(/\.autre$/g, ' > Autre Assurance') // Handle trailing 'autre'
                   .replace(/\./g, ' > ');

                 messages.push(`${readablePath}: ${obj.message}`);
                 return; // Stop recursion for this branch
             }

           // Recursive case: Traverse deeper into objects/arrays
           if (typeof obj === 'object' && obj !== null) { // Add null check
               Object.keys(obj).forEach(key => {
                   // Skip internal react-hook-form properties and non-error related data
                   if (key === 'ref' || key === 'type' || typeof obj[key] !== 'object' || obj[key] === null) return;

                   const newPath = path ? `${path}.${key}` : key;
                   extractMessages(obj[key], newPath);
               });
           }
       }


      extractMessages(errors);

      if (messages.length === 0) {
         console.warn("handleInvalidSubmit a été appelé mais aucun message d'erreur n'a été extrait.", errors);
         // Fallback message if extraction fails unexpectedly
          messages.push("Des erreurs de validation sont présentes. Veuillez vérifier le formulaire.");
      }

      toast({
        title: 'Erreurs de validation', // Updated to sentence case
        description: (
           <ul className="list-disc pl-5 mt-2 max-h-60 overflow-y-auto"> {/* Increased max-h */}
             {messages.slice(0, 15).map((msg, i) => <li key={i}>{msg}</li>)} {/* Show more errors */}
             {messages.length > 15 && <li>Et {messages.length - 15} autres erreurs...</li>}
           </ul>
         ),
        variant: 'destructive',
        duration: 15000 // Increase duration significantly
      });
    };


  const handleConfirmSubmit = async () => {
     if (!internalPayload || !emailExpert || !initialDataId) {
       toast({
         title: 'Erreur interne',
         description: 'Impossible de trouver les données à soumettre, l\'email de l\'expert ou l\'ID initial.',
         variant: 'destructive',
       });
       setSubmissionStatus('error');
       return;
     }

     setSubmissionStatus('submitting'); // Show loading state

     const mailGuest = internalPayload.formData.travelers[0]?.email;
     if (!mailGuest) {
        toast({
         title: 'Erreur',
         description: 'Impossible de trouver l\'email du voyageur principal.',
         variant: 'destructive',
       });
        setSubmissionStatus('error');
        return;
     }

     try {
        // --- 1. Save data to Supabase ---
        console.log("Calling saveTravelFormData with ID:", initialDataId, "and data:", internalPayload.formData);
        const saveResult = await saveTravelFormData(internalPayload.formData, initialDataId);

        if (!saveResult || !saveResult.voyageId) {
             throw new Error("Échec de la sauvegarde des données détaillées dans Supabase.");
        }
         console.log("Données sauvegardées avec succès dans Supabase, voyage ID:", saveResult.voyageId);

         // --- 2. Send data to Webhook ---
         const webhookPayload: WebhookServicePayload = {
             html: internalPayload.htmlContent,
             mailGuest: mailGuest,
             mailExpert: emailExpert // Use emailExpert from initialFormData
         };

         console.log("Sending data to webhook:", webhookPayload);
         const webhookResult = await submitTravelForm(webhookPayload); // Send the correctly structured payload
         console.log("Réponse du Webhook:", webhookResult);

         // --- 3. Update UI ---
         setSubmissionStatus('success'); // Set status to success
         toast({
             title: 'Formulaire soumis', // Updated to sentence case
             description: webhookResult.message || 'Vos informations de voyage ont été sauvegardées et envoyées avec succès.',
             variant: 'default',
             duration: 5000, // Standard duration for success
         });
         setShowPreview(false); // Go back from preview to success screen

     } catch (error: any) {
         console.error("Erreur de Soumission (Supabase ou Webhook):", error);
          setSubmissionStatus('error');
         toast({
             title: 'Échec de la soumission', // Updated to sentence case
             description: error.message || 'Une erreur s\'est produite lors de la sauvegarde ou de l\'envoi de votre formulaire. Veuillez réessayer.',
             variant: 'destructive',
             duration: 10000, // Longer duration for error
         });
     }
   };


  if (submissionStatus === 'success') {
     return (
       <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
         <CardHeader>
           <CardTitle className="text-foreground text-center">Soumission réussie !</CardTitle>
           <CardDescription className="text-center">
             Vos informations de voyage ont été envoyées avec succès.
           </CardDescription>
         </CardHeader>
         <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <p className="text-center">Merci d'avoir rempli le formulaire.</p>
         </CardContent>
       </Card>
     );
   }

   if (submissionStatus === 'error') {
        return (
          <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
            <CardHeader>
               <CardTitle className="text-foreground text-center text-destructive">Échec de la soumission</CardTitle>
               <CardDescription className="text-center">
                   Une erreur s'est produite. Veuillez réessayer.
               </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erreur</AlertTitle>
                  <AlertDescription>
                    Impossible de soumettre le formulaire pour le moment. Vérifiez votre connexion ou contactez le support.
                  </AlertDescription>
                </Alert>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => {
                        setShowPreview(false); // Go back to editing form
                        setSubmissionStatus('idle'); // Reset status
                    }}>Retour à la modification</Button>
                 </div>

            </CardContent>
          </Card>
        );
    }



  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
      <CardHeader>
        <CardTitle className="text-foreground">
           {showPreview ? 'Prévisualisation du document' : 'Formulaire de voyage'} {/* Updated title */}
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
                    <Button variant="outline" onClick={() => setShowPreview(false)} disabled={submissionStatus === 'submitting'}>
                       Retour à la modification
                    </Button>
                    <Button
                      onClick={handleConfirmSubmit}
                      disabled={submissionStatus === 'submitting'}
                      variant="default" // Ensure primary variant is used
                      className="bg-primary text-primary-foreground hover:bg-primary/90" // Explicitly set colors
                    >
                       {submissionStatus === 'submitting' ? (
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
                   <Button
                     type="submit"
                     variant="default"
                     className="bg-primary text-primary-foreground hover:bg-primary/90" // Explicitly set colors
                     disabled={form.formState.isSubmitting} // Disable only during internal RHF submission state
                   >
                       {form.formState.isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Traitement...
                            </>
                        ) : 'Prévisualiser et soumettre'}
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


// Moved CombinedTravelData type to form-schemas.ts to avoid circular dependencies


export default TravelForm;

    