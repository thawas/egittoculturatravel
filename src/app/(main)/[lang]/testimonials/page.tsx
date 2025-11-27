
'use client';
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';
import { useDictionary } from '@/context/DictionaryContext';
import { useParams } from 'next/navigation';

export default function TestimonialsPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const { dictionary } = useDictionary();
  
  if (!dictionary) {
    return null;
  }
  
  return (
      <ClientTestimonialsPage lang={lang} dictionary={dictionary} />
  );
}
