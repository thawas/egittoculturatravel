
'use client';
import { Locale } from '@/i18n-config';
import ClientTestimonialsPage from './ClientTestimonialsPage';
import { getDictionary } from '@/lib/get-dictionary';
import { useEffect, useState } from 'react';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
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
    <>
      <div className="sticky top-0 z-50">
        <Topbar lang={lang} dictionary={dictionary} />
        <Header dictionary={dictionary} lang={lang} />
      </div>
      <ClientTestimonialsPage lang={lang} dictionary={dictionary} />
      <Footer
        lang={lang}
        footerDict={dictionary.footer}
        navDict={dictionary.navigation}
      />
    </>
  );
}
