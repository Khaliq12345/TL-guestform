
'use client';

import React, { useState } from 'react';
import { useForm, FormProvider, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale'; // Import French locale
import { useToast } from '@/hooks/use-toast';
import { InitialFormData, travelFormSchema, TravelFormValues, TravelerInfo } from '@/lib/form-schemas'; // Import schemas and types
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Input } from './ui/input';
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
  const { nombreVoyageurs, prenom, nom, referenceVoyage, dateArrivee, dateDepart, nombreEnfants } = initialFormData;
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
    },
    gdprConsent: false, // Added default value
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

  const handleValidSubmit = async (values: TravelFormValues) => {
    console.log('Formulaire soumis (prévisualisation) :', values);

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

    // Generate HTML for PDF preview
    const generatedHtml = generateTravelFormHtml(submissionData);
    console.log('HTML généré pour la prévisualisation');

    // Prepare payload for webhook (store it for later confirmation)
    const payload: WebhookPayload = {
      formData: submissionData,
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
               const readablePath = path
                  .replace(/^travelers\.(\d+)/, `Voyageur ${parseInt('$1', 10) + 1}`)
                  .replace(/urgence\./, 'Contact Urgence ')
                  .replace(/conditions\./, 'Conditions ')
                  .replace(/\./g, ' > '); // Replace dots with arrows
              messages.push(`${readablePath}: ${obj.message}`);
          } else {
              Object.keys(obj).forEach(key => {
                   // Skip internal react-hook-form properties
                   if (key === 'ref' || key === 'type') return;
                   const newPath = path ? `${path}.${key}` : key;
                   extractMessages(obj[key], newPath);
              });
           }
       }

      extractMessages(errors);

      toast({
        title: 'Erreurs de Validation',
        description: (
           <ul className="list-disc pl-5 mt-2">
             {messages.slice(0, 5).map((msg, i) => <li key={i}>{msg}</li>)}
             {messages.length > 5 && <li>Et {messages.length - 5} autres erreurs...</li>}
           </ul>
         ),
        variant: 'destructive',
        duration: 10000 // Increase duration for longer error messages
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
             title: 'Formulaire Soumis',
             description: result.message || 'Vos informations de voyage ont été soumises avec succès.',
             variant: 'default',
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
             title: 'Échec de la Soumission',
             description: error.message || 'Une erreur s\'est produite lors de la soumission de votre formulaire. Veuillez réessayer.',
             variant: 'destructive',
         });
     } finally {
        setIsSubmitting(false); // Hide loading state
     }
   };


  const handleCancel = () => {
    onGoBack(); // Use the provided handler to go back to the initial form/page
    toast({
      title: 'Formulaire Annulé',
      description: 'Vous avez annulé le formulaire de voyage.',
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
      title: "Formulaire Réinitialisé",
      description: "Tous les champs ont été remis à leurs valeurs par défaut.",
      variant: 'default'
    });
  };


  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg my-6">
      <CardHeader>
        <CardTitle className="text-primary">
           {showPreview ? 'Prévisualisation du Document' : 'Formulaire de Voyage Complet'}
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
                       Retour à la Modification
                    </Button>
                    <Button
                      onClick={handleConfirmSubmit}
                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                      disabled={isSubmitting}
                    >
                       {isSubmitting ? (
                         <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           Soumission...
                         </>
                       ) : (
                         'Confirmer et Soumettre'
                       )}
                     </Button>
                 </div>
            </div>
        ) : (
          <>
            {/* Order Summary Card */}
             <Card className="mb-4 bg-secondary rounded-md shadow">
               <CardHeader>
                 <CardTitle>Votre commande</CardTitle>
               </CardHeader>
               <CardContent className="space-y-1 text-sm p-4 pt-0">
                 <p><strong>Réservataire principal:</strong> {prenom} {nom}</p>
                 <p><strong>Référence de réservation:</strong> {referenceVoyage}</p>
                 <p><strong>Nombre de voyageurs:</strong> {nombreVoyageurs}</p>
                 <p><strong>Dont :</strong> {nombreEnfants || 0} enfants</p>
                 <p><strong>Date d'arrivée prévue:</strong> {dateArrivee ? format(dateArrivee, 'dd/MM/yyyy', { locale: fr }) : 'N/A'}</p>
                 <p><strong>Date de départ prévue:</strong> {dateDepart ? format(dateDepart, 'dd/MM/yyyy', { locale: fr }) : 'N/A'}</p>
               </CardContent>
             </Card>

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(handleValidSubmit, handleInvalidSubmit)} className="grid gap-6">
                {/* Traveler Sections */}
                {Array.from({ length: nombreVoyageurs }).map((_, index) => (
                  <TravelerInfoSection key={index} index={index} form={form} numberOfTravelers={nombreVoyageurs} />
                ))}

                {/* Emergency Contact Section */}
                <EmergencyContactSection form={form} />

                 {/* Signature Section */}
                 <Card className="mb-6 border border-border shadow-md rounded-lg">
                   <CardHeader className="bg-muted/50 p-4 rounded-t-lg">
                     <CardTitle className="text-lg font-semibold">Signature</CardTitle>
                   </CardHeader>
                   <CardContent className="p-6 space-y-4">
                     <div className="text-sm text-muted-foreground space-y-2 mb-4">
                         <p><strong>ACCESSIBILITÉ</strong><br/>
                           Nous sommes conscients des besoins spécifiques des personnes à mobilité réduite. Bien que nos voyages ne soient pas de façon systématique accessibles à tous, nous pouvons offrir des possibilités d'adaptation. Nous vous invitions à nous contacter pour en vérifier les détails auprès de nos experts voyages.
                         </p>
                         <p><strong>TRANSPORT AÉRIEN</strong><br/>
                           Merci de prendre connaissance des restrictions imposées pour le transport aérien (produits interdits…) accessibles sur <a href="https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere" target="_blank" rel="noopener noreferrer" className="underline text-primary hover:text-primary/80">https://www.ecologie.gouv.fr/articles-reglementes-ou-interdits-en-avion-et-en-helicoptere</a>
                         </p>
                         <p><strong>FORMALITÉS/SANTÉ</strong><br/>
                           Veuillez prendre connaissance des informations figurant dans notre proposition de voyage pour les ressortissants français. Pour les autres ressortissants, merci de bien vouloir vous renseigner auprès des autorités compétentes (site du gouvernement, ambassades...)
                         </p>
                     </div>
                     <p className="text-sm text-muted-foreground">
                       Je, soussigné(e) agissant pour moi-même ainsi que pour le compte des autres personnes inscrites ici, certifie avoir pris connaissance des descriptifs détaillés du voyage, des droits du voyageur, des conditions de vente ci-jointes et en particulier des conditions d’annulation/résolution. Je les accepte tous sans réserve et je reconnais également avoir reçu toutes les informations nécessaires pour effectuer le choix de la/des destination(s), notamment celles relatives aux formalités administratives et sanitaires, et celles afférentes à la sécurité du ou des pays. Enfin, j’ai eu accès aux conditions contractuelles des assurances proposées auxquelles j’avais le choix de souscrire ou non.
                     </p>
                     <FormField
                       control={form.control}
                       name="iamNom"
                       render={({ field }) => (
                         <FormItem>
                           <FormLabel>Prénom Nom*</FormLabel>
                           <FormControl>
                             <Input placeholder="Entrez votre nom complet comme signature" {...field} className="border-input focus:border-primary ring-offset-background focus:ring-primary" />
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
                    Retour
                  </Button>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="destructive" onClick={handleCancel} type="button">
                      Annuler
                    </Button>
                    <Button type="button" variant="ghost" onClick={handleReset}>
                      Réinitialiser
                    </Button>
                    <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">
                      {form.formState.isSubmitting ? 'Traitement...' : 'Prévisualiser et Soumettre'}
                    </Button>
                  </div>
                </div>
              </form>
            </FormProvider>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TravelForm;
