
import React from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Topbar } from '@/components/Topbar';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { ClientOnly } from '@/components/ClientOnly';

export default async function MainLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);

  return (
    <CurrencyProvider>
      <div className="flex flex-col min-h-screen">
        <ClientOnly>
          <div className="sticky top-0 z-50">
            <Topbar lang={lang} dictionary={dictionary} />
            <Header dictionary={dictionary} lang={lang} />
          </div>
        </ClientOnly>
        <main className="flex-grow">{children}</main>
        <ClientOnly>
            <Footer
              lang={lang}
              footerDict={dictionary.footer}
              navDict={dictionary.navigation}
            />
        </ClientOnly>
      </div>
    </CurrencyProvider>
  );
}
