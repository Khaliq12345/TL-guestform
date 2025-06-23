
'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import type { InitialFormData } from '@/lib/form-schemas';
// import { initialFormSchema } from '@/lib/form-schemas'; // Not directly used here for validation, but good to keep if needed
import TravelForm from '@/components/TravelForm';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Card components are not used directly on this page anymore for error/loading
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2, Info } from 'lucide-react'; // Added Info icon
import Image from 'next/image';
import { getInitialFormDataById, isTripAlreadySubmitted } from '@/services/supabaseService'; // Import Supabase services

function TravelDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [initialDataId, setInitialDataId] = useState<string | null>(null);
  const [initialFormData, setInitialFormData] = useState<InitialFormData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingRegistration, setIsCheckingRegistration] = useState(false); // New state for registration check
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false); // New state for registration status

  useEffect(() => {
    const id = searchParams.get('id');
    
    if (!id) {
      setError('ID de réservation manquant dans l\'URL. Veuillez recommencer.');
      setIsLoading(false);
      return;
    }
    setInitialDataId(id); // Store the ID immediately

    const fetchAndCheckData = async () => {
      setIsLoading(true);
      setError(null);
      setIsAlreadyRegistered(false); // Reset registration status

      try {
        console.log(`Fetching initial data for ID: ${id}`);
        const data = await getInitialFormDataById(id);
        console.log("Initial data fetched from Supabase:", data);

        if (data) {
          setInitialFormData(data);
          
          // Now check if this trip has already been fully submitted
          setIsCheckingRegistration(true);
          console.log(`Checking registration status for initial_data_id: ${id}`);
          const registered = await isTripAlreadySubmitted(id);
          console.log(`Registration status for ID ${id}: ${registered}`);
          setIsAlreadyRegistered(registered);
          setIsCheckingRegistration(false);

        } else {
          setError(`Impossible de trouver les informations de voyage pour cet ID (${id}). Veuillez vérifier le lien ou recommencer.`);
          setInitialFormData(null);
        }
      } catch (e) {
        console.error('Erreur lors de la récupération ou de la vérification des données:', e);
        setError((e instanceof Error && e.message) || 'Une erreur s\'est produite.');
        setInitialFormData(null);
      } finally {
        setIsLoading(false);
        setIsCheckingRegistration(false); // Ensure this is false on completion
      }
    };

    fetchAndCheckData();
  }, [searchParams, router]); // id is derived from searchParams, no need to add it explicitly if searchParams is there

  const handleGoBack = () => {
    router.push('/from');
  };

  const renderContent = () => {
    if (isLoading || isCheckingRegistration) {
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
            <p className="text-lg">
              {isLoading && !isCheckingRegistration ? 'Chargement des détails du voyage...' : 'Vérification du statut du formulaire...'}
            </p>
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
           {/* Removed button:
           <button onClick={handleGoBack} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
             Retour à l'accueil
           </button>
           */}
        </div>
      );
    }
    
    if (isAlreadyRegistered) {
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
            <Alert variant="default" className="w-[90%] md:w-[600px] mt-4 border-primary">
              <Info className="h-4 w-4 text-primary" /> {/* Using Info icon for non-destructive message */}
              <AlertTitle className="text-primary">Formulaire déjà soumis</AlertTitle>
              <AlertDescription>
                Les informations pour ce voyage ont déjà été complétées et soumises. Si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support.
              </AlertDescription>
            </Alert>
             {/* Removed button:
             <button onClick={handleGoBack} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
               Retour à l'accueil
             </button>
             */}
          </div>
        );
      }

    if (!initialFormData || !initialDataId) {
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
            {/* Removed button:
            <button onClick={handleGoBack} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
              Retour à l'accueil
            </button>
            */}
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
