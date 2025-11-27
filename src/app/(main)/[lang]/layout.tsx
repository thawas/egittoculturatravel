
'use client';

import { Locale } from '@/i18n-config';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { DictionaryProvider } from '@/context/DictionaryContext';
import { getDictionary } from '@/lib/get-dictionary';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useParams } from 'next/navigation';

function LangLayoutSkeleton() {
    return (
        <div>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-[calc(100vh-128px)] w-full" />
        </div>
    )
}

export default function LangLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const lang = params.lang as Locale;
  const [dictionary, setDictionary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lang) return;
    const fetchDictionary = async () => {
        setLoading(true);
        const dict = await getDictionary(lang);
        setDictionary(dict);
        setLoading(false);
    };
    fetchDictionary();
  }, [lang]);

  if (loading || !dictionary) {
      return <LangLayoutSkeleton />;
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
