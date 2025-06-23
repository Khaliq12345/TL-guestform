'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function HomePageRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/from');
  }, [router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-secondary">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Redirecting...</p>
    </div>
  );
}
