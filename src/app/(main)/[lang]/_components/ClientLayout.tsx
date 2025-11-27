
'use client';

import React, { useEffect, useState } from 'react';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { DictionaryProvider } from '@/context/DictionaryContext';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Skeleton } from '@/components/ui/skeleton';

export default function ClientLayout({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: Locale;
}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDictionary = async () => {
      // Don't fetch if lang is not yet available.
      if (!lang) return;

      setLoading(true);
      const dict = await getDictionary(lang);
      setDictionary(dict);
      setLoading(false);
    };
    fetchDictionary();
  }, [lang]);

  if (loading || !dictionary) {
    return (
        <div className="flex flex-col min-h-screen">
             <header className="sticky top-0 z-50">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-20 w-full" />
             </header>
            <main className="flex-grow">
                <div className="space-y-8">
                    <Skeleton className="h-[70vh] w-full" />
                    <div className="container mx-auto py-12 px-4 space-y-4">
                        <Skeleton className="h-8 w-1/4 mx-auto" />
                        <Skeleton className="h-6 w-1/2 mx-auto" />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
                        <Skeleton className="h-96 w-full" />
                        <Skeleton className="h-96 w-full" />
                        <Skeleton className="h-96 w-full" />
                        </div>
                    </div>
                </div>
            </main>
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
