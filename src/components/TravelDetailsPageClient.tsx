"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { InitialFormData, TravelFormValues } from "@/lib/form-schemas";
import TravelForm from "@/components/TravelForm";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2, Info } from "lucide-react";
import Image from "next/image";
import { getTripByInitialId } from "@/services/supabaseService";
import { getInitialFormDataById } from "@/services/formDataService";
import { Locale } from "../../i18n-config";
import { useDictionary } from "@/context/DictionaryProvider";

interface TravelDetailsPageClientProps {
  lang: Locale;
}

export default function TravelDetailsPageClient({
  lang,
}: TravelDetailsPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [initialDataId, setInitialDataId] = useState<string | null>(null);
  const [initialFormData, setInitialFormData] =
    useState<InitialFormData | null>(null);
  const [draftData, setDraftData] = useState<Partial<TravelFormValues> | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingRegistration, setIsCheckingRegistration] = useState(false);
  const [isAlreadyCompleted, setIsAlreadyCompleted] = useState(false);

  const dictionary = useDictionary();

  const d = dictionary.travelDetailsPage;

  console.log(initialFormData, "initialFormData");
  useEffect(() => {
    const id = searchParams.get("id");

    if (!id) {
      setError(d.missingId);
      setIsLoading(false);
      return;
    }
    setInitialDataId(id);

    const fetchAndCheckData = async () => {
      setIsLoading(true);
      setError(null);
      setIsAlreadyCompleted(false);
      setDraftData(null);

      try {
        const data = await getInitialFormDataById(id);
        if (!data) {
          setError(d.notFound.replace("{id}", id));
          setIsLoading(false);
          return;
        }
        setInitialFormData(data);

        setIsCheckingRegistration(true);
        const tripData = await getTripByInitialId(id);
        setIsCheckingRegistration(false);

        if (tripData) {
          if (tripData.status === "completed") {
            setIsAlreadyCompleted(true);
          } else if (tripData.status === "inProgress" && tripData.formData) {
            console.log("Draft data found, setting it for the form.");
            setDraftData(tripData.formData);
          }
        }
      } catch (e) {
        console.error(
          "Erreur lors de la récupération ou de la vérification des données:",
          e
        );
        setError((e instanceof Error && e.message) || d.genericError);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndCheckData();
  }, [searchParams, router, d]);

  const handleGoBack = () => {
    router.push(`/${lang}/form`);
  };

  const renderContent = () => {
    if (isLoading || isCheckingRegistration) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png"
              alt="Tierra Latina Logo"
              width={200}
              height={50}
              data-ai-hint="tierra latina logo"
              priority
            />
          </div>
          <div className="flex items-center mt-4">
            <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
            <p className="text-lg">
              {isLoading && !isCheckingRegistration
                ? d.loadingDetails
                : d.checkingStatus}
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
              src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png"
              alt="Tierra Latina Logo"
              width={200}
              height={50}
              data-ai-hint="tierra latina logo"
              priority
            />
          </div>
          <Alert variant="destructive" className="w-[90%] md:w-[600px] mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{d.errorTitle}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      );
    }

    if (isAlreadyCompleted) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png"
              alt="Tierra Latina Logo"
              width={200}
              height={50}
              data-ai-hint="tierra latina logo"
              priority
            />
          </div>
          <Alert
            variant="default"
            className="w-[90%] md:w-[600px] mt-4 border-primary"
          >
            <Info className="h-4 w-4 text-primary" />
            <AlertTitle className="text-primary">
              {d.alreadySubmittedTitle}
            </AlertTitle>
            <AlertDescription>{d.alreadySubmittedDescription}</AlertDescription>
          </Alert>
        </div>
      );
    }

    if (!initialFormData || !initialDataId) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
          <div>
            <Image
              src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png"
              alt="Tierra Latina Logo"
              width={200}
              height={50}
              data-ai-hint="tierra latina logo"
              priority
            />
          </div>
          <p className="mt-4">{d.noData}</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
        <div>
          <Image
            src="https://www.tierra-latina.com/wp-content/uploads/2018/02/Tierra_Latina_Logo_180.png"
            alt="Tierra Latina Logo"
            width={200}
            height={50}
            data-ai-hint="tierra latina logo"
            priority
          />
        </div>
        <TravelForm
          initialDataId={initialDataId}
          initialFormData={initialFormData}
          draftData={draftData}
          onGoBack={handleGoBack}
          lang={lang}
        />
      </div>
    );
  };

  return renderContent();
}
