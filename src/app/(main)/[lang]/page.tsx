
'use client';
import { Locale } from '@/i18n-config';
import ClientHomePage from './_components/ClientHomePage';
import { useDictionary } from '@/context/DictionaryContext';
import { useParams } from 'next/navigation';

export default function HomePage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const { dictionary } = useDictionary();

  // The parent layout will show a skeleton while the dictionary is loading.
  // We just wait here until the dictionary is available.
  if (!dictionary) {
    return null;
  }

  return (
    <ClientHomePage
      lang={lang}
      dictionary={dictionary}
    />
  );
}
