import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { i18n } from "@/i18n-config";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { DynamicTheme } from "@/components/DynamicTheme";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Egitto Cultura Travel",
  description: "Your expert travel agency for tours in Egypt.",
};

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
        <DynamicTheme />
      </head>
      <body className={inter.className}>
        <FirebaseClientProvider>
          <CurrencyProvider>
            {children}
            <Toaster />
          </CurrencyProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
