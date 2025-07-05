
import { Locale } from '../../../../i18n-config'
import FormPageClient from '@/components/FormPageClient';

export default async function FormPage({
  params: { lang },
}: {
  params: { lang: Locale }
}) {
  return <FormPageClient lang={lang} />
}
