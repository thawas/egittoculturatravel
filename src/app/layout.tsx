

import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import { FirebaseClientProvider } from '@/firebase';
import './globals.css';
import Topbar from '@/components/Topbar';

export const metadata: Metadata = {
  title: 'EgittoCultura | Your Adventure Awaits',
  description: 'Custom tour and travel website for unforgettable journeys in Egypt.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
            <Topbar />
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
          <Toaster />
          <ScrollToTop />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
