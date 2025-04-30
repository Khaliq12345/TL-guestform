'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { InitialFormData, initialFormSchema } from '@/lib/form-schemas';
import TravelForm from '@/components/TravelForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';
import { parseISO } from 'date-fns';
import Image from 'next/image'; // Import next/image

function TravelDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [initialFormData, setInitialFormData] = useState<InitialFormData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const data: Record<string, any> = {};
    searchParams.forEach((value, key) => {
      if (key === 'dateArrivee' || key === 'dateDepart') {
        try {
          data[key] = parseISO(value); // Decode ISO strings back to Dates
        } catch (e) {
           console.error(`Erreur lors de l'analyse de la date pour la clé ${key}:`, value, e);
           data[key] = null; // Handle potential parsing errors
        }
      } else if (key === 'nombreVoyageurs' || key === 'nombreEnfants') {
        data[key] = parseInt(value, 10);
      } else {
        data[key] = value;
      }
    });

    const result = initialFormSchema.safeParse(data);

    if (result.success) {
      setInitialFormData(result.data as InitialFormData);
      setError(null);
    } else {
      console.error('Échec de la validation des paramètres URL:', result.error.flatten());
      setError('Informations de voyage invalides ou manquantes dans l\'URL. Veuillez recommencer.');
      setInitialFormData(null);
      // Optionally redirect or show a more prominent error
      // router.push('/');
    }
  }, [searchParams, router]);

  const handleGoBack = () => {
    router.push('/');
  };

  if (error) {
     return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
            {/* Shanti Travel Logo */}
             <div className="mb-8 mt-6">
               <Image
                  src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png" // Placeholder image URL
                  alt="Shanti Travel Logo"
                  width={200}
                  height={50}
                  data-ai-hint="shanti travel logo" // Hint for image generation
                  priority // Load the logo quickly
               />
             </div>
            <Alert variant="destructive" className="w-[90%] md:w-[600px]">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Erreur</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
         </div>
     );
  }

  if (!initialFormData) {
    // Optional: Show a loading state while parsing params
    return (
         <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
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
             <p>Chargement des détails du voyage...</p>
         </div>
    );
  }

  return (
     <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
        {/* Shanti Travel Logo */}
         <div className="mb-8 mt-6">
           <Image
              src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png" // Placeholder image URL
              alt="Shanti Travel Logo"
              width={200}
              height={50}
              data-ai-hint="shanti travel logo" // Hint for image generation
              priority // Load the logo quickly
           />
         </div>
        <TravelForm initialFormData={initialFormData} onGoBack={handleGoBack} />
    </div>
  );
}


export default function TravelDetailsPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-screen">Chargement...</div>}>
             <TravelDetailsContent />
        </Suspense>
    );
}
