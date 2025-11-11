import type { Metadata } from 'next';
import React from 'react';
import { i18n, type Locale } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import { getSiteSettings, getLocalizationSettings } from '@/lib/data';
import { hexToHsl } from '@/lib/utils';
import { ClientProviders } from './ClientProviders';
import Topbar from '@/components/Topbar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import '../globals.css';


export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }): Promise<Metadata> {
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
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale }
}>) {
  const { lang } = params;
  const settings = await getSiteSettings();
  const localization = await getLocalizationSettings();
  const dictionary = await getDictionary(lang);

  // Debugging logs
  console.log(`[layout.tsx] Current language: ${lang}`);
  console.log(`[layout.tsx] Loaded dictionary keys:`, Object.keys(dictionary));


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
    <>
      <style>{colorStyles}</style>
      <ClientProviders 
        currencies={localization.currencies} 
        defaultCurrencyCode={localization.defaultCurrency}
      >
        <div className="flex min-h-screen flex-col">
          <Topbar settings={settings} localization={localization} lang={lang} />
          <Header settings={settings} dictionary={dictionary.header} lang={lang} />
           <main className="flex-grow">
              {children}
          </main>
          <Footer settings={settings} dictionary={dictionary.footer} lang={lang} />
        </div>
        <ScrollToTop />
      </ClientProviders>
    </>
  );
}
