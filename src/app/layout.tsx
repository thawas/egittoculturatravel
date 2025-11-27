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
import { getSiteSettings } from '@/lib/data';

type Props = {
  params: { lang: Locale };
};

// Remove the server-side data fetching from generateMetadata to prevent build errors.
// The dynamic title and favicon are handled on the client-side via DynamicTheme and useEffect.
export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  // Static fallback metadata
  const siteName = "Egitto Cultura Travel";
  const description = "Your expert travel agency for tours in Egypt.";
  const logoUrl = "https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE.png";
  const faviconUrl = '/favicon.ico';
  
  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: siteName,
    description: description,
    icons: {
      icon: faviconUrl,
    },
    openGraph: {
      title: siteName,
      description: description,
      images: [logoUrl, ...previousImages],
    },
  };
}

export async function generateStaticParams() {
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
