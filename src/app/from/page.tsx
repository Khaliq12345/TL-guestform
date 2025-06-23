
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

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state for Supabase submission

  const onSubmitInitialForm = async (data: InitialFormData) => {
    setIsSubmitting(true);
    try {
      const result = await saveInitialFormData(data);
      if (result && result.id) {
        const url = `${window.location.origin}/from/travel-details?id=${result.id}`;
        setGeneratedUrl(url);
        toast({
          title: "Lien généré",
          description: "Les informations initiales ont été sauvegardées.",
          variant: "default",
        });
      } else {
        throw new Error("Échec de la sauvegarde des données initiales.");
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde des données initiales :", error);
      toast({
        title: "Erreur",
        description: (error instanceof Error && error.message) || "Impossible de sauvegarder les données initiales. Veuillez réessayer.",
        variant: "destructive",
      });
      setGeneratedUrl(null); // Ensure no URL is shown on error
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedUrl) {
      navigator.clipboard.writeText(generatedUrl)
        .then(() => {
          toast({
            title: "Copié !",
            description: "URL copiée dans le presse-papiers.",
            variant: "default",
          });
        })
        .catch(err => {
          console.error('Échec de la copie de l\'URL: ', err);
           toast({
              title: "Erreur",
              description: "Échec de la copie de l'URL.",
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
        <InitialForm onSubmit={onSubmitInitialForm} isSubmitting={isSubmitting} />
      ) : (
        <Card className="w-[90%] md:w-[600px] shadow-lg rounded-lg">
           <CardHeader>
             <CardTitle>Lien guest</CardTitle>
             <CardDescription>Partagez ce lien avec les voyageurs ou accédez directement au formulaire détaillé.</CardDescription>
           </CardHeader>
           <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="generated-url">URL générée</Label>
                <div className="flex gap-2">
                   <Input id="generated-url" type="text" value={generatedUrl} readOnly className="flex-grow" />
                   <Button variant="outline" size="icon" onClick={copyToClipboard} aria-label="Copier l'URL">
                     <Copy className="h-4 w-4" />
                   </Button>
                 </div>
              </div>
               <Button onClick={proceedToDetails} className="w-full">
                 Accéder au formulaire détaillé
               </Button>
               <Button variant="outline" onClick={() => setGeneratedUrl(null)} className="w-full">
                 Retour
               </Button>
           </CardContent>
         </Card>
      )}
    </div>
  );
}
