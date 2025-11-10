import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";
import type { Locale } from './i18n-config';

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode,
  params: { lang: Locale }
}) {
  return (
    <html lang={params.lang} dir={params.lang === 'ar' ? 'rtl' : 'ltr'}>
      <body>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
      </body>
    </html>
  )
}
