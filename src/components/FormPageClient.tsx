
'use client';

import React, { useState } from 'react';
import type { InitialFormData } from '@/lib/form-schemas';
import InitialForm from '@/components/InitialForm';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { saveInitialFormData } from '@/services/supabaseService'; // Import Supabase service
import { Dictionary } from '@/lib/get-dictionary';
import { Locale } from '../../i18n-config';

export default function FormPageClient({ dictionary, lang }: { dictionary: Dictionary, lang: Locale }) {
  const router = useRouter();
  const { toast } = useToast();
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state for Supabase submission

  const d = dictionary.formPage;

  const onSubmitInitialForm = async (data: InitialFormData) => {
    setIsSubmitting(true);
    try {
      const result = await saveInitialFormData(data);
      if (result && result.id) {
        const url = `/${lang}/form/travel-details?id=${result.id}`;
        setGeneratedUrl(url);
        toast({
          title: d.generatedUrlTitle,
          description: d.generatedUrlSuccess,
          variant: "default",
        });
      } else {
        throw new Error("Échec de la sauvegarde des données initiales.");
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde des données initiales :", error);
      toast({
        title: d.errorTitle,
        description: (error instanceof Error && error.message) || d.errorSaving,
        variant: "destructive",
      });
      setGeneratedUrl(null); // Ensure no URL is shown on error
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedUrl) {
      const fullUrl = `${window.location.origin}${generatedUrl}`;
      navigator.clipboard.writeText(fullUrl)
        .then(() => {
          toast({
            title: d.copied,
            description: d.urlCopied,
            variant: "default",
          });
        })
        .catch(err => {
          console.error('Échec de la copie de l\'URL: ', err);
           toast({
              title: d.errorTitle,
              description: d.copyFailed,
              variant: "destructive",
           });
        });
    }
  };

  const proceedToDetails = () => {
     if (generatedUrl) {
       router.push(generatedUrl);
     }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-6 bg-secondary">
       <div >
         <Image
            src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
            alt="Shanti Travel Logo"
            width={200}
            height={50}
            data-ai-hint="shanti travel logo"
            priority
         />
       </div>

      {!generatedUrl ? (
        <InitialForm onSubmit={onSubmitInitialForm} isSubmitting={isSubmitting} dictionary={dictionary.initialForm} />
      ) : (
        <Card className="w-[90%] md:w-[600px] shadow-lg rounded-lg">
           <CardHeader>
             <CardTitle>{d.guestLink}</CardTitle>
             <CardDescription>{d.guestLinkDescription}</CardDescription>
           </CardHeader>
           <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="generated-url">{d.generatedUrlLabel}</Label>
                <div className="flex gap-2">
                   <Input id="generated-url" type="text" value={`${window.location.origin}${generatedUrl}`} readOnly className="flex-grow" />
                   <Button variant="outline" size="icon" onClick={copyToClipboard} aria-label={d.copyUrlButton}>
                     <Copy className="h-4 w-4" />
                   </Button>
                 </div>
              </div>
               <Button onClick={proceedToDetails} className="w-full">
                 {d.proceedToDetails}
               </Button>
               <Button variant="outline" onClick={() => setGeneratedUrl(null)} className="w-full">
                 {d.back}
               </Button>
           </CardContent>
         </Card>
      )}
    </div>
  );
}
