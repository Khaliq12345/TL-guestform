'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import type { Dictionary } from '@/lib/get-dictionary';

interface DictionaryContextType {
  dictionary: Dictionary;
}

const DictionaryContext = createContext<DictionaryContextType | null>(null);

export const DictionaryProvider = ({
  children,
  dictionary,
}: {
  children: ReactNode;
  dictionary: Dictionary;
}) => {
  return (
    <DictionaryContext.Provider value={{ dictionary }}>
      {children}
    </DictionaryContext.Provider>
  );
};

export const useDictionary = (): Dictionary => {
  const context = useContext(DictionaryContext);
  if (!context) {
    throw new Error('useDictionary must be used within a DictionaryProvider');
  }
  return context.dictionary;
};
