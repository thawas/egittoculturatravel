
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n, Locale } from '@/i18n-config';
import { DynamicTheme } from '@/components/DynamicTheme';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';
import { getLocalizationConfig } from '@/lib/data';

// Return static metadata to avoid server-side data fetching and prevent crashes.
export function generateMetadata(): Metadata {
    return {
      title: 'Egitto Cultura Travel',
      description: 'Your expert travel agency for tours in Egypt.',
    };
}

export async function generateStaticParams() {
    const localizationConfig = await getLocalizationConfig();
    const languages = localizationConfig?.languages || [];
    // Ensure we have a valid array of locale codes.
    const locales = languages.map(lang => lang.code).filter(Boolean);
    // Fallback to default if config is empty.
    if (locales.length === 0) {
        return [{ lang: i18n.defaultLocale }];
    }
    return locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {

  const localizationConfig = await getLocalizationConfig();
  const langConfig = localizationConfig?.languages?.find((l: any) => l.code === params.lang);
  const direction = langConfig?.direction || 'ltr';

  return (
    <html lang={params.lang} dir={direction} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&display=swap" rel="stylesheet" />
        <DynamicTheme />
      </head>
      <body>
        <FirebaseClientProvider>
           <CurrencyProvider>
             {children}
          </CurrencyProvider>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
