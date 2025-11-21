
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
  const [currency, setCurrencyState] = useState<string>(defaultCurrency);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // On mount, you could potentially load a saved currency from localStorage
    // For now, we just stick to the default to ensure hydration safety.
  }, []);

  const setCurrency = (newCurrency: string) => {
    if (hasMounted) {
      setCurrencyState(newCurrency);
      // Here you could save to localStorage
    }
  };

  const getFormattedPrice = useCallback((prices: number | { [key: string]: number | null } | undefined) => {
    let basePrice: number | null | undefined = null;

    if (typeof prices === 'number') {
        basePrice = prices;
    } else if (typeof prices === 'object' && prices !== null) {
        const defaultCurrencyCode = defaultCurrency.toLowerCase();
        basePrice = prices[defaultCurrencyCode];
    }

    if (basePrice === null || basePrice === undefined) {
      return { price: null, hasPrice: false };
    }
    
    // During server render or initial client render, always use the default currency
    const effectiveCurrency = !hasMounted ? defaultCurrency : currency;
    const selectedCurrencyInfo = currencies.find(c => c.code.toLowerCase() === effectiveCurrency.toLowerCase());
    
    let finalPrice = basePrice;
    if (selectedCurrencyInfo && effectiveCurrency.toLowerCase() !== defaultCurrency.toLowerCase()) {
        const conversionRate = selectedCurrencyInfo.rate;
        finalPrice = basePrice * conversionRate;
    }

    return {
        price: new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: effectiveCurrency.toUpperCase(),
        }).format(finalPrice),
        hasPrice: true,
    };
  }, [currency, currencies, defaultCurrency, hasMounted]);
  
  const value = {
    currency: !hasMounted ? defaultCurrency : currency,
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
