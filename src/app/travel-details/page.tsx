
'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import type { InitialFormData } from '@/lib/form-schemas';
import { initialFormSchema } from '@/lib/form-schemas';
import TravelForm from '@/components/TravelForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { getInitialFormDataById } from '@/services/supabaseService'; // Import Supabase service

function TravelDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [initialDataId, setInitialDataId] = useState<string | null>(null); // Store the ID
  const [initialFormData, setInitialFormData] = useState<InitialFormData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Loading state for fetching data

  useEffect(() => {
    const id = searchParams.get('id');
    setInitialDataId(id); // Store the ID

    if (!id) {
      setError('ID de réservation manquant dans l\'URL. Veuillez recommencer.');
      setIsLoading(false);
      // Optionally redirect
      // router.push('/');
      return;
    }

    const fetchInitialData = async () => {
      setIsLoading(true);
      setError(null); // Reset error before fetching
      try {
        console.log(`Fetching data for ID: ${id}`);
        const data = await getInitialFormDataById(id);
        console.log("Data fetched from Supabase:", data); // Log fetched data
        if (data) {
          // Data from Supabase service should already have dates parsed
          const result = initialFormSchema.safeParse(data);
          if (result.success) {
             console.log("Validated initial data:", result.data);
            setInitialFormData(result.data as InitialFormData);
            setError(null);
          } else {
            console.error('Échec de la validation des données récupérées:', result.error.flatten());
            setError('Données de voyage invalides récupérées. Veuillez vérifier ou recommencer.');
            setInitialFormData(null);
          }
        } else {
          setError(`Impossible de trouver les informations de voyage pour cet ID (${id}). Veuillez vérifier le lien ou recommencer.`);
          setInitialFormData(null);
        }
      } catch (e) {
        console.error('Erreur lors de la récupération des données initiales:', e);
        setError((e instanceof Error && e.message) || 'Une erreur s\'est produite lors de la récupération des informations de voyage.');
        setInitialFormData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [searchParams, router]);

  const handleGoBack = () => {
    router.push('/');
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
              alt="Shanti Travel Logo"
              width={200}
              height={50}
              data-ai-hint="shanti travel logo"
              priority
            />
          </div>
          <div className="flex items-center mt-4">
            <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
            <p className="text-lg">Chargement des détails du voyage...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
              alt="Shanti Travel Logo"
              width={200}
              height={50}
              data-ai-hint="shanti travel logo"
              priority
            />
          </div>
          <Alert variant="destructive" className="w-[90%] md:w-[600px] mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Erreur</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
           <button onClick={() => router.push('/')} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
             Retour à l'accueil
           </button>
        </div>
      );
    }

    if (!initialFormData || !initialDataId) {
       // This case might be covered by error state if data fetch fails or data is null
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
            <div>
               <Image
                  src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
                  alt="Shanti Travel Logo"
                  width={200}
                  height={50}
                  data-ai-hint="shanti travel logo"
                  priority
               />
            </div>
           <p className="mt-4">Aucune donnée de voyage trouvée ou ID manquant.</p>
            <button onClick={() => router.push('/')} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
              Retour à l'accueil
            </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
        <div>
          <Image
            src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
            alt="Shanti Travel Logo"
            width={200}
            height={50}
            data-ai-hint="shanti travel logo"
            priority
          />
        </div>
        {/* Pass initialDataId to TravelForm */}
        <TravelForm initialDataId={initialDataId} initialFormData={initialFormData} onGoBack={handleGoBack} />
      </div>
    );
  };

  return renderContent();
}

export default function TravelDetailsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://shanti-strapi-uploads.s3.eu-central-1.amazonaws.com/SHANTI_2_1_788f935331.png"
              alt="Shanti Travel Logo"
              width={200}
              height={50}
              data-ai-hint="shanti travel logo"
              priority
            />
          </div>
           <div className="flex items-center mt-4">
             <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
             <p className="text-lg">Chargement...</p>
           </div>
      </div>
    }>
      <TravelDetailsContent />
    </Suspense>
  );
}

    