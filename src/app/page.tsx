'use client';

import React from 'react';
import { InitialFormData } from '@/services/travel-form';
import InitialForm from '@/components/InitialForm';
import { useRouter } from 'next/navigation';
import { formatISO } from 'date-fns';

export default function Home() {
  const router = useRouter();

  const onSubmitInitialForm = (data: InitialFormData) => {
    const params = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => {
      if (value instanceof Date) {
        params.append(key, formatISO(value)); // Encode dates as ISO strings
      } else if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });

    router.push(`/travel-details?${params.toString()}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-secondary">
      <h1 className="text-2xl font-bold text-primary mb-4">VoyageInfo</h1>
      <InitialForm onSubmit={onSubmitInitialForm} />
    </div>
  );
}
