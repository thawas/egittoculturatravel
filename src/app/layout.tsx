

import type { Metadata, ResolvingMetadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n, Locale } from '@/i18n-config';
import { DynamicTheme } from '@/components/DynamicTheme';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';
import { BodyFontManager } from '@/components/BodyFontManager';
import { getLocalizationConfig, getSiteSettings } from '@/lib/data';
import VisitTracker from '@/components/VisitTracker';
import { SiteSettings } from '@/lib/definitions';

type Props = {
  params: { lang: Locale };
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  // IMPORTANT: This function runs at build time and on the server.
  // It cannot reliably access Firebase Admin SDK due to auth issues in some build environments.
  // Therefore, we use hardcoded fallbacks to ensure the build never fails.
  // Dynamic metadata will be handled on the client-side or in runtime server components if needed.
  let settings: SiteSettings | null = null;
  try {
    settings = await getSiteSettings();
  } catch (error) {
    console.error("generateMetadata failed to fetch settings, using fallback.", error);
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: settings?.siteName || 'Egitto Cultura Travel',
    description: settings?.metaDescription || 'Your expert travel agency for tours in Egypt.',
    icons: {
      icon: settings?.faviconUrl || '/favicon.ico',
    },
    openGraph: {
      images: [settings?.logoUrl || '', ...previousImages],
    },
  };
}

export async function generateStaticParams() {
    // IMPORTANT: This function also runs at build time and cannot reliably use Firebase Admin SDK.
    // We will use the fallback locales from the config file to ensure the build is stable.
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
