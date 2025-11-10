
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";

export default function RootLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: { lang: string }
}) {
  return (
    <html lang={params?.lang || 'en'} dir={params?.lang === 'ar' ? 'rtl' : 'ltr'}>
      <body>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
      </body>
    </html>
  )
}
