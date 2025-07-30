
import { Locale } from '../../../../i18n-config'
import FormPageClient from '@/components/FormPageClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Formulaire voyage Tierra Latina',
  description: 'Formulaire voyage Tierra Latina',
};

export default async function FormPage({
  params: { lang },
}: {
  params: { lang: Locale }
}) {
  return <FormPageClient lang={lang} />
}
