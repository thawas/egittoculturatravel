
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Currency } from '@/lib/definitions';

type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  getFormattedPrice: (prices: number | { [key: string]: number | null } | undefined) => { price: string | null; hasPrice: boolean };
  currencies: Currency[];
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children, currencies, defaultCurrency }: { children: ReactNode, currencies: Currency[], defaultCurrency: string }) => {
  const [currency, setCurrency] = useState<string>(defaultCurrency);
  
  useEffect(() => {
    setCurrency(defaultCurrency);
  }, [defaultCurrency]);

  const getFormattedPrice = useCallback((prices: number | { [key: string]: number | null } | undefined) => {
    let basePrice: number | null | undefined = null;

    if (typeof prices === 'number') {
        basePrice = prices;
    } else if (typeof prices === 'object' && prices !== null) {
        // This handles the old multi-currency object format for backward compatibility
        // The main price should be stored in the default currency (e.g., 'usd')
        const defaultCurrencyCode = defaultCurrency.toLowerCase();
        basePrice = prices[defaultCurrencyCode];
    }

    if (basePrice === null || basePrice === undefined) {
      return { price: null, hasPrice: false };
    }

    const selectedCurrencyInfo = currencies.find(c => c.code.toLowerCase() === currency.toLowerCase());
    
    let finalPrice = basePrice;
    if (selectedCurrencyInfo && currency.toLowerCase() !== defaultCurrency.toLowerCase()) {
        const conversionRate = selectedCurrencyInfo.rate;
        finalPrice = basePrice * conversionRate;
    }

    return {
        price: new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency.toUpperCase(),
        }).format(finalPrice),
        hasPrice: true,
    };
  }, [currency, currencies, defaultCurrency]);
  

  const value = {
    currency,
    setCurrency,
    currencies,
    getFormattedPrice,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
