
import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";

import type { Metadata } from 'next';
import React from 'react';
import { getDictionary } from '@/get-dictionary';
import { getLocalizationSettings, getSiteSettings } from '@/lib/data';
import { hexToHsl } from '@/lib/utils';
import { ClientProviders } from '@/components/ClientProviders';
import Topbar from '@/components/Topbar';
import { i18n } from '@/i18n-config';


export async function generateMetadata(): Promise<Metadata> {
    const lang = i18n.defaultLocale;
    const dictionary = await getDictionary(lang);
    const settings = await getSiteSettings();
    
    return {
        title: {
            default: settings.siteName || 'EgittoCultura',
            template: `%s | ${settings.siteName}`,
        },
        description: dictionary.homepage.hero_subtitle,
        keywords: 'Egypt tours, travel Egypt, Pyramids, Nile cruise, Cairo, Luxor, Aswan',
        openGraph: {
            title: settings.siteName || 'EgittoCultura',
            description: dictionary.homepage.hero_subtitle,
            images: [
                {
                    url: settings.logoUrl,
                    width: 1200,
                    height: 630,
                    alt: settings.siteName,
                },
            ],
        },
         twitter: {
            card: 'summary_large_image',
            title: settings.siteName || 'EgittoCultura',
            description: dictionary.homepage.hero_subtitle,
            images: [settings.logoUrl],
        },
    };
}


export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = i18n.defaultLocale;
  const settings = await getSiteSettings();
  const localization = await getLocalizationSettings();

  const primaryHsl = settings.primaryColor ? hexToHsl(settings.primaryColor) : null;
  const accentHsl = settings.accentColor ? hexToHsl(settings.accentColor) : null;
  const backgroundHsl = settings.backgroundColor ? hexToHsl(settings.backgroundColor) : null;
  const foregroundHsl = settings.foregroundColor ? hexToHsl(settings.foregroundColor) : null;

  const topbarBg = settings.topbarBackgroundColor || 'hsl(var(--primary))';
  const topbarFg = settings.topbarFontColor || 'hsl(var(--primary-foreground))';
  const headerBg = settings.headerBackgroundColor || 'hsl(var(--background))';
  const headerFg = settings.headerFontColor || 'hsl(var(--foreground))';
  const footerBg = settings.footerBackgroundColor || 'hsl(var(--primary))';
  const footerFg = settings.footerFontColor || 'hsl(var(--primary-foreground))';

  const colorStyles = `
    :root {
      ${primaryHsl ? `--primary: ${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%;` : ''}
      ${accentHsl ? `--accent: ${accentHsl.h} ${accentHsl.s}% ${accentHsl.l}%;` : ''}
      ${accentHsl ? `--ring: ${accentHsl.h} ${accentHsl.s}% ${accentHsl.l}%;` : ''}
      ${backgroundHsl ? `--background: ${backgroundHsl.h} ${backgroundHsl.s}% ${backgroundHsl.l}%;` : ''}
      ${foregroundHsl ? `--foreground: ${foregroundHsl.h} ${foregroundHsl.s}% ${foregroundHsl.l}%;` : ''}

      --topbar-background: ${topbarBg};
      --topbar-foreground: ${topbarFg};
      --header-background: ${headerBg};
      --header-foreground: ${headerFg};
      --footer-background: ${footerBg};
      --footer-foreground: ${footerFg};
    }
  `;
  
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <body>
         <style>{colorStyles}</style>
         <FirebaseClientProvider>
            <ClientProviders 
                currencies={localization.currencies} 
                defaultCurrencyCode={localization.defaultCurrency}
              >
              <div className="flex min-h-screen flex-col">
                  <Topbar settings={settings} />
                  {children}
              </div>
            </ClientProviders>
        </FirebaseClientProvider>
      </body>
    </html>
  )
}
