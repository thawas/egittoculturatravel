
import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { getLocalizationSettings } from "@/lib/data";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { Toaster } from '@/components/ui/toaster';

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: { lang: string }
}) {
  const localization = await getLocalizationSettings();
  return (
    <html lang={params?.lang || 'en'} dir={params?.lang === 'ar' ? 'rtl' : 'ltr'}>
      <body>
        <FirebaseClientProvider>
          <CurrencyProvider currencies={localization.currencies} defaultCurrencyCode={localization.defaultCurrency}>
            {children}
            <Toaster />
          </CurrencyProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  )
}
