
'use client';

import { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import type { Currency } from '@/lib/types';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number, targetCurrency?: Currency) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({
  children,
  currencies,
  defaultCurrencyCode,
}: {
  children: ReactNode;
  currencies: Currency[];
  defaultCurrencyCode: string;
}) {
  const defaultCurrency = useMemo(() => {
    return currencies.find(c => c.code === defaultCurrencyCode) || currencies[0] || { code: 'USD', symbol: '$', rate: 1 };
  }, [currencies, defaultCurrencyCode]);

  const [currency, setCurrencyState] = useState<Currency>(defaultCurrency);

  const setCurrency = (newCurrency: Currency) => {
    // You might want to save this to localStorage in a real app
    setCurrencyState(newCurrency);
  };

  const formatPrice = (amount: number, targetCurrency?: Currency) => {
    const finalCurrency = targetCurrency || currency;
    const convertedAmount = amount * finalCurrency.rate;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: finalCurrency.code,
      currencyDisplay: 'symbol',
    }).format(convertedAmount);
  };

  const value = {
    currency,
    setCurrency,
    formatPrice,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}

    