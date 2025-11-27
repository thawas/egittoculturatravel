

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n, Locale } from '@/i18n-config';
import { DynamicTheme } from '@/components/DynamicTheme';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';
import { BodyFontManager } from '@/components/BodyFontManager';
import { getLocalizationConfig } from '@/lib/data';
import VisitTracker from '@/components/VisitTracker';

// Return static metadata to avoid server-side data fetching and prevent crashes.
export function generateMetadata(): Metadata {
    return {
      title: 'Egitto Cultura Travel',
      description: 'Your expert travel agency for tours in Egypt.',
    };
}

export async function generateStaticParams() {
    try {
        const config = await getLocalizationConfig();
        if (config && config.languages && config.languages.length > 0) {
            const validLocales = config.languages
                .filter(lang => lang.published)
                .map(lang => lang.code)
                .filter(code => i18n.locales.includes(code as any));
            if (validLocales.length > 0) {
                return validLocales.map((locale) => ({ lang: locale }));
            }
        }
    } catch (error) {
        console.error("Failed to generate static params from settings, falling back to default.", error);
    }
    // Fallback to default locales if any server-side fetching fails.
    return i18n.locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {

  return (
    <html lang={params.lang} suppressHydrationWarning>
      <head>
        <link rel="icon" href="https://firebasestorage.googleapis.com/v0/b/studio-3170562365-9c0cd.firebasestorage.app/o/Logo-Icon.png?alt=media&token=103dfe3b-21a7-40da-b461-ecdee070a749" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&display=swap" rel="stylesheet" />
        <DynamicTheme />
      </head>
      <body>
        <VisitTracker />
        <BodyFontManager />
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
