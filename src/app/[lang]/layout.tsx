
import type {Metadata} from 'next';
import {Geist, Geist_Mono} from 'next/font/google';
import '../globals.css';
import { Toaster } from '@/components/ui/toaster'; // Import Toaster
import { Locale } from '../../../i18n-config';
import { getDictionary } from '@/lib/get-dictionary';
import { DictionaryProvider } from '@/context/DictionaryProvider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Voyage info', // Updated to sentence case
  description: 'Formulaire de réservation de voyage en plusieurs étapes', // Already sentence case
};

export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale }
}>) {
  const dictionary = await getDictionary(params.lang);
  return (
    <html lang={params.lang}>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <DictionaryProvider dictionary={dictionary}>
          {children}
          <Toaster /> {/* Add Toaster here */}
        </DictionaryProvider>
      </body>
    </html>
  );
}
