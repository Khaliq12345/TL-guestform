'use client';

import React, { useState } from 'react';
import { InitialFormData } from '@/lib/form-schemas';
import InitialForm from '@/components/InitialForm';
import { useRouter } from 'next/navigation';
import { formatISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast'; // Import useToast
import Image from 'next/image'; // Import next/image

export default function Home() {
  const router = useRouter();
  const { toast } = useToast(); // Get toast function
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);

  const onSubmitInitialForm = (data: InitialFormData) => {
    const params = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => {
      if (value instanceof Date) {
        params.append(key, formatISO(value)); // Encode dates as ISO strings
      } else if (value !== undefined && value !== null && value !== '') { // Avoid adding empty params
        params.append(key, String(value));
      }
    });

    // Construct the full URL including the current origin
    const url = `${window.location.origin}/travel-details?${params.toString()}`;
    setGeneratedUrl(url);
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
       {/* Shanti Travel Logo */}
       <div className="mb-8">
         <Image
            src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png" // Placeholder image URL
            alt="Shanti Travel Logo"
            width={200}
            height={50}
            data-ai-hint="shanti travel logo" // Hint for image generation
            priority // Load the logo quickly
         />
       </div>

      <h1 className="text-2xl font-bold text-primary mb-6">VoyageInfo</h1>
      {!generatedUrl ? (
        <InitialForm onSubmit={onSubmitInitialForm} />
      ) : (
        <Card className="w-[90%] md:w-[600px] shadow-lg rounded-lg">
           <CardHeader>
             <CardTitle>Lien de voyage généré</CardTitle>
             <CardDescription>Utilisez ce lien pour accéder au formulaire complet, ou copiez-le pour partager/enregistrer.</CardDescription>
           </CardHeader>
           <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="generated-url">URL Générée</Label>
                <div className="flex gap-2">
                   <Input id="generated-url" type="text" value={generatedUrl} readOnly className="flex-grow" />
                   <Button variant="outline" size="icon" onClick={copyToClipboard} aria-label="Copier l'URL">
                     <Copy className="h-4 w-4" />
                   </Button>
                 </div>
              </div>
               <Button onClick={proceedToDetails} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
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
