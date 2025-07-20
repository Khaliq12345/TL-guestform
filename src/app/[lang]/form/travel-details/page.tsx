
import { Suspense } from 'react';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '../../../../../i18n-config';
import TravelDetailsPageClient from '@/components/TravelDetailsPageClient';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getInitialFormDataById } from '@/services/formDataService';

type Props = {
  params: { lang: Locale };
  searchParams: { [key: string]: string | string[] | undefined };
};

export async function generateMetadata(
  { searchParams }: Props
): Promise<Metadata> {
  const id = typeof searchParams.id === 'string' ? searchParams.id : undefined;

  if (id) {
    const initialData = await getInitialFormDataById(id);
    if (initialData && initialData.tripName) {
      const tripName = initialData.tripName;
      return {
        title: `Confirmation du voyage : ${tripName}`,
        description: `${tripName} avec Shanti Travel`,
      };
    }
  }

  // Fallback metadata
  return {
    title: 'Confirmation du voyage',
    description: 'Confirmez les détails de votre voyage avec Shanti Travel',
  };
}


export default async function TravelDetailsPage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  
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
             <p className="text-lg">{dictionary.travelDetailsPage.loading}</p>
           </div>
      </div>
    }>
      <TravelDetailsPageClient lang={lang} />
    </Suspense>
  );
}
