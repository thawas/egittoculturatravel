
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
    // This function now fetches data on the server, which can be unreliable.
    // If issues persist, this might need to be made static again.
    try {
        const localizationConfig = await getLocalizationConfig();
        const languages = localizationConfig?.languages || [];
        const locales = languages.map(lang => lang.code).filter(Boolean);
        if (locales.length === 0) {
            return i18n.locales.map((locale) => ({ lang: locale }));
        }
        return locales.map((locale) => ({ lang: locale }));
    } catch (error) {
        console.warn("Failed to fetch dynamic locales for static params, falling back to default i18n config. Error:", error);
        return i18n.locales.map((locale) => ({ lang: locale }));
    }
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {

  // The direction is now handled on the client in DynamicTheme to avoid server auth issues.
  return (
    <html lang={params.lang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&display=swap" rel="stylesheet" />
        <DynamicTheme lang={params.lang} />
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
