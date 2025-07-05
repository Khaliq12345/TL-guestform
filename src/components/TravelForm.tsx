
'use client';

import React, { useState } from 'react';
import { useForm, FormProvider, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { travelFormSchema } from '@/lib/form-schemas';
import type { InitialFormData, TravelFormValues, TravelerInfo, CombinedTravelData as CombinedTravelDataType } from '@/lib/form-schemas';
import TravelerInfoSection from './TravelerInfoSection';
import EmergencyContactSection from './EmergencyContactSection';
import TermsAndConditionsSection from './TermsAndConditionsSection';
import SignatureSection from './SignatureSection';
import OrderSummaryCard from '@/components/OrderSummaryCard';
import { submitTravelForm } from '@/services/travel-form';
import { saveTravelFormData } from '@/services/supabaseService';
import { generateTravelFormHtml } from '@/lib/html-generator';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { isValid } from 'date-fns';
import { Dictionary } from '@/lib/get-dictionary';

interface TravelFormProps {
  initialDataId: string;
  initialFormData: InitialFormData;
  onGoBack: () => void;
  dictionary: Dictionary;
}

interface InternalPayload {
  formData: CombinedTravelDataType;
  htmlContent: string;
}

interface WebhookServicePayload {
  html: string;
  mailGuest: string;
  mailExpert: string;
  tripId: string;
}

const TravelForm: React.FC<TravelFormProps> = ({ initialDataId, initialFormData, onGoBack, dictionary }) => {
  const { numberOfTravelers, numberOfChildren, expertEmail } = initialFormData;
  const { toast } = useToast();
  const router = useRouter();

  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [internalPayload, setInternalPayload] = useState<InternalPayload | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const d = dictionary.travelForm;

  const defaultTraveler: Omit<TravelerInfo, 'id'> = {
    prenom: '',
    nom: '',
    civIdx: '1',
    dateNaissance: undefined,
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
      dateDelivrance: undefined, 
      dateExpiration: undefined,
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
      gdprConsent: false,
    },
  };

  const numAdults = numberOfTravelers - (numberOfChildren || 0);

  const defaultTravelers = Array.from({ length: numberOfTravelers }, (_, index) => {
    const isAdult = index < numAdults;
    const travelerData = {
      ...defaultTraveler,
      estEnfant: isAdult ? 'adult' : 'child',
    };
    if (index === 0) {
      return { ...travelerData, prenom: initialFormData.firstName || '', nom: initialFormData.lastName || '', estEnfant: 'adult' };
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
    mode: 'onChange',
  });

  React.useEffect(() => {
    form.setValue('iamNom', `${initialFormData.firstName || ''} ${initialFormData.lastName || ''}`);
  }, [initialFormData.firstName, initialFormData.lastName, form]);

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
            } catch {}
        }
         if (typeof date === 'number') {
            try {
                const parsed = new Date(date);
                 if (isValid(parsed)) {
                    return parsed;
                 }
            } catch {}
         }
        return undefined;
    };

  const handleValidSubmit = async (values: TravelFormValues) => {
    console.log('Form submitted (preview):', values);

    const submissionData: CombinedTravelDataType = {
        ...initialFormData,
        ...values,
        arrivalDate: getValidDate(initialFormData.arrivalDate),
        departureDate: getValidDate(initialFormData.departureDate),
        travelers: values.travelers.map(traveler => ({
            ...traveler,
            dateNaissance: getValidDate(traveler.dateNaissance),
            passeport: {
                ...traveler.passeport,
                dateDelivrance: getValidDate(traveler.passeport.dateDelivrance),
                dateExpiration: getValidDate(traveler.passeport.dateExpiration),
            },
            assurance: {
              ...traveler.assurance
            }
        }))
    };

    const generatedHtml = generateTravelFormHtml(submissionData, dictionary);
    console.log('HTML generated for preview');

    const payload: InternalPayload = {
      formData: submissionData,
      htmlContent: generatedHtml,
    };

    setInternalPayload(payload);
    setPreviewHtml(generatedHtml);
    setShowPreview(true);
    setSubmissionStatus('idle');
  };

  const handleInvalidSubmit = (errors: FieldErrors<TravelFormValues>) => {
      console.error('Validation errors detected:', errors);
      let messages: string[] = [];

       function extractMessages(obj: any, path: string = ''): void {
           if (!obj) return;

            if (Array.isArray(obj) && path === 'travelers') {
                obj.forEach((item, index) => {
                    if (item && typeof item === 'object') {
                        extractMessages(item, `${path}.${index}`);
                    }
                });
                return;
            }

            if (obj.message && typeof obj.message === 'string') {
                let readablePath = path;
                const travelerMatch = path.match(/^travelers\.(\d+)/);
                 if (travelerMatch?.[1]) {
                    const travelerIndexString = travelerMatch[1];
                    const travelerIndex = parseInt(travelerIndexString, 10);
                     if (!isNaN(travelerIndex)) {
                         readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur ${travelerIndex + 1}`);
                     } else {
                          console.warn(`Invalid traveler index parsed: ${travelerIndexString}`);
                         readablePath = readablePath.replace(/^travelers\.(\d+)/, `Voyageur (Index Invalide: ${travelerMatch[1]})`);
                     }
                 }
                 readablePath = readablePath
                   .replace(/\.urgence\./g, ' > Contact Urgence > ')
                   .replace(/\.conditions\./g, ' > Conditions > ')
                   .replace(/\.adresse\./g, ' > Adresse > ')
                   .replace(/\.passeport\./g, ' > Passeport > ')
                   .replace(/\.assurance\.autre\./g, ' > Assurance > Autre > ')
                   .replace(/\.assurance\./g, ' > Assurance > ')
                   .replace(/\.autre$/g, ' > Autre Assurance')
                   .replace(/\./g, ' > ');

                 messages.push(`${readablePath}: ${obj.message}`);
                 return;
             }

           if (typeof obj === 'object' && obj !== null) {
               Object.keys(obj).forEach(key => {
                   if (key === 'ref' || key === 'type' || typeof obj[key] !== 'object' || obj[key] === null) return;
                   const newPath = path ? `${path}.${key}` : key;
                   extractMessages(obj[key], newPath);
               });
           }
       }

      extractMessages(errors);

      if (messages.length === 0) {
         console.warn("handleInvalidSubmit called but no error messages extracted.", errors);
          messages.push("Des erreurs de validation sont présentes. Veuillez vérifier le formulaire.");
      }

      toast({
        title: d.toastErrorTitle,
        description: (
           <ul className="list-disc pl-5 mt-2 max-h-60 overflow-y-auto">
             {messages.slice(0, 15).map((msg, i) => <li key={i}>{msg}</li>)}
             {messages.length > 15 && <li>et {messages.length - 15} autres erreurs...</li>}
           </ul>
         ),
        variant: 'destructive',
        duration: 15000
      });
    };

  const handleConfirmSubmit = async () => {
     if (!internalPayload || !emailExpert || !initialDataId) {
       toast({
         title: 'Internal Error',
         description: 'Cannot find data to submit, expert email, or initial ID.',
         variant: 'destructive',
       });
       setSubmissionStatus('error');
       return;
     }

     setSubmissionStatus('submitting');

     const mailGuest = internalPayload.formData.travelers[0]?.email;
     if (!mailGuest) {
        toast({
         title: 'Error',
         description: 'Cannot find the main traveler\'s email.',
         variant: 'destructive',
       });
        setSubmissionStatus('error');
        return;
     }

     try {
        console.log("Calling saveTravelFormData with ID:", initialDataId, "and data:", internalPayload.formData);
        const saveResult = await saveTravelFormData(internalPayload.formData, initialDataId);

        if (!saveResult || !saveResult.voyageId) {
             throw new Error("Failed to save detailed data in Supabase.");
        }
         console.log("Data saved successfully in Supabase, trip ID:", saveResult.voyageId);

         const webhookPayload: WebhookServicePayload = {
             html: internalPayload.htmlContent,
             mailGuest: mailGuest,
             mailExpert: emailExpert,
             tripId: saveResult.voyageId,
         };

         console.log("Sending data to webhook:", webhookPayload);
         const webhookResult = await submitTravelForm(webhookPayload);
         console.log("Webhook response:", webhookResult);

         setSubmissionStatus('success');
         toast({
             title: d.successTitle,
             description: webhookResult.message || d.successDescription,
             variant: 'default',
             duration: 5000,
         });
         setShowPreview(false);

     } catch (error: any) {
         console.error("Submission Error (Supabase or Webhook):", error);
          setSubmissionStatus('error');
         toast({
             title: d.errorTitle,
             description: error.message || d.errorDescription,
             variant: 'destructive',
             duration: 10000,
         });
     }
   };

  if (submissionStatus === 'success') {
     return (
       <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
         <CardHeader>
           <CardTitle className="text-foreground text-center">{d.successTitle}</CardTitle>
           <CardDescription className="text-center">
             {d.successDescription}
           </CardDescription>
         </CardHeader>
         <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <p className="text-center">{d.successThanks}</p>
         </CardContent>
       </Card>
     );
   }

   if (submissionStatus === 'error') {
        return (
          <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
            <CardHeader>
               <CardTitle className="text-foreground text-center text-destructive">{d.errorTitle}</CardTitle>
               <CardDescription className="text-center">
                   {d.errorDescription}
               </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4 p-10">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Erreur</AlertTitle>
                  <AlertDescription>
                    {d.errorSupport}
                  </AlertDescription>
                </Alert>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => {
                        setShowPreview(false);
                        setSubmissionStatus('idle');
                    }}>{d.backToEdit}</Button>
                 </div>

            </CardContent>
          </Card>
        );
    }

  return (
    <Card className="w-[90%] md:w-[900px] shadow-xl rounded-lg ">
      <CardHeader>
        <CardTitle className="text-foreground">
           {showPreview ? d.previewTitle : d.formTitle}
        </CardTitle>
         {!showPreview && (
            <CardDescription>
               {d.importantNotice.split('\n').map((line, i) => <React.Fragment key={i}>{line}<br /></React.Fragment>)}
            </CardDescription>
         )}
         {showPreview && (
             <CardDescription>
                {d.previewNotice}
             </CardDescription>
          )}
      </CardHeader>
      <CardContent className="grid gap-6">
        {showPreview && previewHtml ? (
            <div className="space-y-6">
                 <div
                    className="border rounded-md p-4 bg-muted/10 overflow-auto max-h-[60vh]"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                 />
                 <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-border gap-4 sm:gap-0">
                    <Button variant="outline" onClick={() => setShowPreview(false)} disabled={submissionStatus === 'submitting'}>
                       {d.backToEdit}
                    </Button>
                    <Button
                      onClick={handleConfirmSubmit}
                      disabled={submissionStatus === 'submitting'}
                      variant="default"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                       {submissionStatus === 'submitting' ? (
                         <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           {d.submitting}
                         </>
                       ) : (
                         d.confirmAndSubmit
                       )}
                     </Button>
                 </div>
            </div>
        ) : (
          <>
            <OrderSummaryCard initialFormData={initialFormData} dictionary={dictionary.orderSummary} />

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(handleValidSubmit, handleInvalidSubmit)} className="grid gap-6">
                {Array.from({ length: numberOfTravelers }).map((_, index) => (
                  <TravelerInfoSection key={index} index={index} form={form} numberOfTravelers={numberOfTravelers} dictionary={dictionary} />
                ))}

                <EmergencyContactSection form={form} dictionary={dictionary.emergencyContact} />

                <SignatureSection form={form} dictionary={dictionary.signature} />

                <TermsAndConditionsSection form={form} dictionary={dictionary.terms} />

                <div className="flex flex-col sm:flex-row justify-end items-center mt-6 pt-4 border-t border-border gap-4">
                   <Button
                     type="submit"
                     variant="default"
                     className="bg-primary text-primary-foreground hover:bg-primary/90"
                     disabled={form.formState.isSubmitting}
                   >
                       {form.formState.isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {d.processing}
                            </>
                        ) : d.previewAndSubmit}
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

export default TravelForm;
