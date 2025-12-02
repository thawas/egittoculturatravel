
'use client';
import { CurrencyProvider } from '@/context/CurrencyContext';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <CurrencyProvider>
        <div className="flex flex-col min-h-screen">
            <main className="flex-grow">{children}</main>
        </div>
    </CurrencyProvider>
  );
}
