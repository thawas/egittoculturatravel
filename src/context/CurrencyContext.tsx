
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Currency, LocalizationConfig, SiteSettings } from '@/lib/definitions';
import { getLocalizationConfig, getSiteSettings } from '@/lib/data';

type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  getFormattedPrice: (prices: { [key: string]: number | null }) => { price: string | null; hasPrice: boolean };
  currencies: Currency[];
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrency] = useState<string>('usd');
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [defaultCurrency, setDefaultCurrency] = useState('usd');
  
  useEffect(() => {
    async function fetchConfig() {
      const [localizationConfig, settings] = await Promise.all([
        getLocalizationConfig(),
        getSiteSettings(),
      ]);
      
      const availableCurrencies = localizationConfig?.currencies || [];
      const siteDefaultCurrency = settings?.defaultCurrency || 'usd';

      setCurrencies(availableCurrencies);
      setDefaultCurrency(siteDefaultCurrency);
      setCurrency(siteDefaultCurrency);
    }
    fetchConfig();
  }, []);

  const getFormattedPrice = useCallback((prices: { [key: string]: number | null }) => {
    if (!prices || typeof prices !== 'object') {
      return { price: null, hasPrice: false };
    }

    const selectedCurrencyInfo = currencies.find(c => c.code.toLowerCase() === currency.toLowerCase());
    const defaultCurrencyInfo = currencies.find(c => c.code.toLowerCase() === defaultCurrency.toLowerCase());
    const basePriceUsd = prices[defaultCurrency.toLowerCase()];

    let finalPrice: number | null = null;
    
    // 1. Direct price in selected currency
    if (prices[currency.toLowerCase()] !== undefined && prices[currency.toLowerCase()] !== null) {
      finalPrice = prices[currency.toLowerCase()];
    } 
    // 2. Convert from default currency
    else if (basePriceUsd !== undefined && basePriceUsd !== null && selectedCurrencyInfo && defaultCurrencyInfo) {
      const conversionRate = selectedCurrencyInfo.rate;
      finalPrice = basePriceUsd * conversionRate;
    }

    if (finalPrice !== null && finalPrice !== undefined) {
      return {
        price: new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currency.toUpperCase(),
        }).format(finalPrice),
        hasPrice: true,
      };
    }

    return { price: null, hasPrice: false };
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
