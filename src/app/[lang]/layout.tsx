

import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import ScrollToTop from '@/components/ScrollToTop';
import '../globals.css';
import { getSiteSettings, getLocalizationSettings } from '@/lib/data';
import { hexToHsl } from '@/lib/utils';
import { i18n, type Locale } from '@/i18n-config'
import { getDictionary } from '@/get-dictionary';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import Topbar from '@/components/Topbar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CurrencyProvider } from '@/context/CurrencyContext';


export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale } }): Promise<Metadata> {
    const settings = await getSiteSettings();
    
    return {
        title: {
            default: settings.siteName || 'EgittoCultura',
            template: `%s | ${settings.siteName}`,
        },
        description: 'Custom tour and travel website for unforgettable journeys in Egypt.',
        keywords: 'Egypt tours, travel Egypt, Pyramids, Nile cruise, Cairo, Luxor, Aswan',
        openGraph: {
            title: settings.siteName || 'EgittoCultura',
            description: 'Custom tour and travel website for unforgettable journeys in Egypt.',
            images: [
                {
                    url: settings.logoUrl,
                    width: 1200,
                    height: 630,
                    alt: settings.siteName,
                },
            ],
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
  const settings = await getSiteSettings();
  const localization = await getLocalizationSettings();
  const dictionary = await getDictionary(params.lang)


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
    <html lang={params.lang} dir={params.lang === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet" />
        <style>{colorStyles}</style>
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <CurrencyProvider currencies={localization.currencies} defaultCurrencyCode={localization.defaultCurrency}>
            <div className="flex min-h-screen flex-col">
                <Topbar settings={settings} localization={localization} lang={params.lang} />
                <Header settings={settings} dictionary={dictionary.header} lang={params.lang} />
                <main className="flex-grow">{children}</main>
                <Footer settings={settings} dictionary={dictionary.footer} lang={params.lang}/>
            </div>
            <Toaster />
            <ScrollToTop />
          </CurrencyProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

    