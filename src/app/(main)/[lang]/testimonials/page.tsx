
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';
import { getDictionary } from '@/lib/get-dictionary';

export default async function TestimonialsPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  // Data is now fetched on the client
  return <ClientTestimonialsPage lang={lang} dictionary={dictionary} />;
}
