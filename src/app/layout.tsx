
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { i18n } from '@/i18n-config';
import { getSiteSettings } from '@/lib/data';
import { DynamicTheme } from '@/components/DynamicTheme';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  // This may fail if the server-side auth issue persists, but it's for metadata only
  // and won't crash the page render itself.
  try {
    const settings = await getSiteSettings();
    return {
      title: settings?.siteName || 'Egitto Cultura Travel',
      description:
        settings?.metaDescription || 'Your expert travel agency for tours in Egypt.',
      openGraph: {
        images: [settings?.logoUrl || ''],
      },
    };
  } catch (error) {
    console.error("Failed to generate metadata:", error);
    return {
      title: 'Egitto Cultura Travel',
      description: 'Your expert travel agency for tours in Egypt.',
    }
  }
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
