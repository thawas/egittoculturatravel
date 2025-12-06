
'use client';
import { CurrencyProvider } from '@/context/CurrencyContext';
import React from 'react';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <CurrencyProvider>
        <div className="flex flex-col min-h-screen">
            <main className="flex-grow">
              <React.Suspense fallback={<div>Loading...</div>}>
                {children}
              </React.Suspense>
            </main>
        </div>
    </CurrencyProvider>
  );
}
