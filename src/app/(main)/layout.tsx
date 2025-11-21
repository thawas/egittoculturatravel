
import React from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Topbar } from '@/components/Topbar';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { getSiteSettings, getLocalizationConfig } from '@/lib/data';
import { CurrencyProvider } from '@/context/CurrencyContext';

export default async function MainLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  const settings = await getSiteSettings();
  const localizationConfig = await getLocalizationConfig();
  const currencies = localizationConfig?.currencies || [];

  return (
    <CurrencyProvider
      currencies={currencies}
      defaultCurrency={settings?.defaultCurrency || 'usd'}
    >
      <div className="flex flex-col min-h-screen">
        <div className="sticky top-0 z-50">
          <Topbar lang={lang} settings={settings} dictionary={dictionary} />
          <Header dictionary={dictionary} lang={lang} settings={settings} />
        </div>
        <main className="flex-grow">{children}</main>
        <Footer
          footerDict={dictionary.footer}
          navDict={dictionary.navigation}
          settings={settings}
        />
      </div>
    </CurrencyProvider>
  );
}
