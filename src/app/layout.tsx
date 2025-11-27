
import type { Metadata, ResolvingMetadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n, Locale } from '@/i18n-config';
import { DynamicTheme } from '@/components/DynamicTheme';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';
import { BodyFontManager } from '@/components/BodyFontManager';
import VisitTracker from '@/components/VisitTracker';
import { SiteSettings } from '@/lib/definitions';

type Props = {
  params: { lang: Locale };
};

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  // IMPORTANT: This function runs at build time and on the server.
  // It cannot reliably access Firebase Admin SDK due to auth issues in some build environments.
  // Therefore, we use hardcoded fallbacks to ensure the build never fails.
  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: 'Egitto Cultura Travel',
    description: 'Your expert travel agency for tours in Egypt.',
    icons: {
      icon: '/favicon.ico',
    },
    openGraph: {
      images: ['', ...previousImages],
    },
  };
}

export async function generateStaticParams() {
    // This function must not perform data fetching. Fallback to static config.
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
