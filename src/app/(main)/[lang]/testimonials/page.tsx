
'use client';
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';
import { getDictionary } from '@/lib/get-dictionary';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function TestimonialsPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    if (!lang) return;
    const fetchDictionary = async () => {
      const dict = await getDictionary(lang);
      setDictionary(dict);
    };
    fetchDictionary();
  }, [lang]);

  if (!dictionary) {
    return null;
  }
  
  return (
      <ClientTestimonialsPage lang={lang} dictionary={dictionary} />
  );
}
