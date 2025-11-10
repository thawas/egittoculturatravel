
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  )
}
