
import './globals.css';
import { FirebaseClientProvider } from "@/firebase/client-provider";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <FirebaseClientProvider>
      {children}
    </FirebaseClientProvider>
  )
}
