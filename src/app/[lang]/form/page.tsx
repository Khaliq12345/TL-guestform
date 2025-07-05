
import { getDictionary } from '@/lib/get-dictionary'
import { Locale } from '../../../../i18n-config'
import FormPageClient from '@/components/FormPageClient';

export default async function FormPage({
  params: { lang },
}: {
  params: { lang: Locale }
}) {
  const dictionary = await getDictionary(lang)
  return <FormPageClient dictionary={dictionary} lang={lang} />
}
