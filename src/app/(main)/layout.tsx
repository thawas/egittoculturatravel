
import React from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Topbar } from '@/components/Topbar';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { CurrencyProvider } from '@/context/CurrencyContext';

export default async function MainLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);

  // Data fetching is removed from here to prevent server crashes.
  // Components will fetch their own data or use defaults.

  return (
    // The provider will now fetch its own data.
    <CurrencyProvider>
      <div className="flex flex-col min-h-screen">
        <div className="sticky top-0 z-50">
          <Topbar lang={lang} dictionary={dictionary} />
          <Header dictionary={dictionary} lang={lang} />
        </div>
        <main className="flex-grow">{children}</main>
        <Footer
          footerDict={dictionary.footer}
          navDict={dictionary.navigation}
        />
      </div>
    </CurrencyProvider>
  );
}
