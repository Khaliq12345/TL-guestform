
'use client';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Locale } from '../../../i18n-config';

export default function HomePageRedirect() {
  const router = useRouter();
  const params = useParams();
  const lang = params.lang as Locale;

  useEffect(() => {
    if (lang) {
      router.replace(`/${lang}/form`);
    }
  }, [router, lang]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-secondary">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Redirecting...</p>
    </div>
  );
}
