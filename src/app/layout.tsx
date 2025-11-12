
import { ReactNode } from 'react';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <FirebaseClientProvider>{children}</FirebaseClientProvider>
      </body>
    </html>
  );
}
