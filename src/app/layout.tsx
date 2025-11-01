
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Toaster } from "@/components/ui/toaster"
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import { FirebaseClientProvider } from '@/firebase';
import './globals.css';
import Topbar from '@/components/Topbar';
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
  const headersList = headers();
  const pathname = headersList.get('x-next-pathname') || '';

  const showHeaderFooter = !pathname.startsWith('/admin') && !pathname.startsWith('/login');

  const primaryHsl = settings.primaryColor ? hexToHsl(settings.primaryColor) : null;
  const accentHsl = settings.accentColor ? hexToHsl(settings.accentColor) : null;
  const backgroundHsl = settings.backgroundColor ? hexToHsl(settings.backgroundColor) : null;
  const foregroundHsl = settings.foregroundColor ? hexToHsl(settings.foregroundColor) : null;

  const colorStyles = `
    :root {
      ${primaryHsl ? `--primary: ${primaryHsl.h} ${primaryHsl.s}% ${primaryHsl.l}%;` : ''}
      ${accentHsl ? `--accent: ${accentHsl.h} ${accentHsl.s}% ${accentHsl.l}%;` : ''}
      ${accentHsl ? `--ring: ${accentHsl.h} ${accentHsl.s}% ${accentHsl.l}%;` : ''}
      ${backgroundHsl ? `--background: ${backgroundHsl.h} ${backgroundHsl.s}% ${backgroundHsl.l}%;` : ''}
      ${foregroundHsl ? `--foreground: ${foregroundHsl.h} ${foregroundHsl.s}% ${foregroundHsl.l}%;` : ''}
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
        <FirebaseClientProvider>
          <div className="flex min-h-screen flex-col">
            {showHeaderFooter && <Topbar settings={settings} />}
            {showHeaderFooter && <Header settings={settings} />}
            <main className="flex-grow">{children}</main>
            {showHeaderFooter && <Footer settings={settings} />}
          </div>
          <Toaster />
          <ScrollToTop />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
