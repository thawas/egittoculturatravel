'use client';

import { CurrencyProvider } from '@/context/CurrencyContext';
import { Toaster } from '@/components/ui/toaster';
import type { Currency } from '@/lib/types';

export function ClientProviders({
  children,
  currencies,
  defaultCurrencyCode,
}: {
  children: React.ReactNode;
  currencies: Currency[];
  defaultCurrencyCode: string;
}) {
  return (
    <CurrencyProvider currencies={currencies} defaultCurrencyCode={defaultCurrencyCode}>
      {children}
      <Toaster />
    </CurrencyProvider>
  );
}
