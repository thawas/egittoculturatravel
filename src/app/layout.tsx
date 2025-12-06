
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { DynamicTheme } from '@/components/DynamicTheme';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';
import { BodyFontManager } from '@/components/BodyFontManager';
import VisitTracker from '@/components/VisitTracker';

// Static metadata as a fallback. Dynamic values are handled by DynamicTheme.tsx
export const metadata: Metadata = {
  title: 'Egitto Cultura Travel',
  description: 'Your expert travel agency for tours in Egypt.',
  // The icon is now handled dynamically in DynamicTheme.tsx to prevent conflicts.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    // The `lang` attribute will be set by the layout inside the `[lang]` directory
    <html suppressHydrationWarning>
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
          <React.Suspense fallback={<div>Loading...</div>}>
            {children}
          </React.Suspense>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
