
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Toaster } from "@/components/ui/toaster"
import ScrollToTop from '@/components/ScrollToTop';
import './globals.css';
import { getSettings } from '@/lib/data';
import { hexToHsl } from '@/lib/utils';


export const metadata: Metadata = {
  title: 'EgittoCultura | Your Adventure Awaits',
  description: 'Custom tour and travel website for unforgettable journeys in Egypt.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
        <style>{colorStyles}</style>
      </head>
      <body className="font-body antialiased">
          {children}
          <Toaster />
          <ScrollToTop />
      </body>
    </html>
  );
}
