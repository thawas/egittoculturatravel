

import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import { FirebaseClientProvider } from '@/firebase';
import './globals.css';
import Topbar from '@/components/Topbar';
import { getSettings } from '@/lib/data';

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

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <div className="flex min-h-screen flex-col">
            <Topbar settings={settings} />
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer settings={settings} />
          </div>
          <Toaster />
          <ScrollToTop />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
