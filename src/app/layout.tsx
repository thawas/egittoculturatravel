
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n, Locale } from '@/i18n-config';
import { DynamicTheme } from '@/components/DynamicTheme';
import Script from 'next/script';
import { getDictionary } from '@/lib/get-dictionary';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { ClientOnly } from '@/components/ClientOnly';
import { Topbar } from '@/components/Topbar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import React from 'react';


const inter = Inter({ subsets: ['latin'] });

// Return static metadata to avoid server-side data fetching and prevent crashes.
export function generateMetadata(): Metadata {
    return {
      title: 'Egitto Cultura Travel',
      description: 'Your expert travel agency for tours in Egypt.',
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

  const dictionary = await getDictionary(params.lang);

  return (
    <html lang={params.lang} suppressHydrationWarning>
      <head>
        <DynamicTheme />
      </head>
      <body className={inter.className}>
        <FirebaseClientProvider>
           <CurrencyProvider>
            <div className="flex flex-col min-h-screen">
              <ClientOnly>
                <div className="sticky top-0 z-50">
                  <Topbar lang={params.lang} dictionary={dictionary} />
                  <Header dictionary={dictionary} lang={params.lang} />
                </div>
              </ClientOnly>
              <main className="flex-grow">{children}</main>
              <ClientOnly>
                  <Footer
                    lang={params.lang}
                    footerDict={dictionary.footer}
                    navDict={dictionary.navigation}
                  />
              </ClientOnly>
            </div>
          </CurrencyProvider>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
