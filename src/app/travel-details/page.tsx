'use client';
import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function Redirector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  useEffect(() => {
    const destination = id ? `/from/travel-details?id=${id}` : '/from/travel-details';
    router.replace(destination);
  }, [router, id]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-secondary">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="ml-2">Redirecting...</p>
    </div>
  );
}


export default function TravelDetailsRedirectPage() {
  return (
    <Suspense fallback={
        <div className="flex h-screen w-full items-center justify-center bg-secondary">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2">Loading...</p>
        </div>
    }>
      <Redirector />
    </Suspense>
  );
}
