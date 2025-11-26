
'use client';

import React, { useEffect, useState } from 'react';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { DictionaryProvider } from '@/context/DictionaryContext';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function ClientLayout({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: Locale;
}) {
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDictionary = async () => {
      const dict = await getDictionary(lang);
      setDictionary(dict);
    };
    fetchDictionary();
  }, [lang]);

  if (!dictionary) {
    return (
        <div className="flex flex-col min-h-screen">
             <header className="h-32 sticky top-0 z-50"></header>
            <main className="flex-grow">{children}</main>
        </div>
    );
  }

  return (
    <DictionaryProvider dictionary={dictionary}>
        <div className="sticky top-0 z-50">
            <Topbar lang={lang} />
            <Header lang={lang} />
        </div>
        {children}
        <Footer lang={lang} />
    </DictionaryProvider>
  );
}
