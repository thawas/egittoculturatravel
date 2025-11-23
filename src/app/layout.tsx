
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n } from '@/i18n-config';
// Removed getSiteSettings import to prevent server-side data fetching in layout
import { DynamicTheme } from '@/components/DynamicTheme';
import Script from 'next/script';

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

export default function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: string };
}>) {

  return (
    <html lang={params.lang} suppressHydrationWarning>
      <head>
        {/* DynamicTheme will now fetch its own data or use defaults */}
        <DynamicTheme />
        {/* The script tags below will be handled on a subsequent turn if they rely on settings */}
      </head>
      <body className={inter.className}>
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
