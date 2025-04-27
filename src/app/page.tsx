'use client';

import React, { useState } from 'react';
import { InitialFormData } from '@/services/travel-form';
import InitialForm from '@/components/InitialForm';
import TravelForm from '@/components/TravelForm';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { initialFormSchema } from '@/lib/form-schemas';

export default function Home() {
  const [initialFormData, setInitialFormData] = useState<InitialFormData | null>(null);

  const { reset } = useForm({
    resolver: zodResolver(initialFormSchema),
  });

  const onSubmitInitialForm = (data: InitialFormData) => {
    setInitialFormData(data);
  };

  const handleGoBack = () => {
    setInitialFormData(null);
    reset();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <h1 className="text-2xl font-bold text-primary mb-4">VoyageInfo</h1>
      {!initialFormData ? (
        <InitialForm onSubmit={onSubmitInitialForm} />
      ) : (
        <TravelForm initialFormData={initialFormData} onGoBack={handleGoBack} />
      )}
    </div>
  );
}

