
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Currency, SiteSettings, LocalizationConfig } from '@/lib/definitions';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';


type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  getFormattedPrice: (prices: number | { [key: string]: number | null } | undefined) => { price: string | null; hasPrice: boolean };
  currencies: Currency[];
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<string>('usd');
  const [defaultCurrency, setDefaultCurrency] = useState('usd');
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const localizationDoc = getDoc(doc(firestore, "localization/site"));
            const settingsDoc = getDoc(doc(firestore, "settings/site"));

            const [localizationSnap, settingsSnap] = await Promise.all([localizationDoc, settingsDoc]);

            const fetchedCurrencies = (localizationSnap.exists() ? (localizationSnap.data() as LocalizationConfig).currencies : []) || [];
            const fetchedDefaultCurrency = (settingsSnap.exists() ? (settingsSnap.data() as SiteSettings).defaultCurrency : 'usd') || 'usd';

            setCurrencies(fetchedCurrencies);
            setDefaultCurrency(fetchedDefaultCurrency);
            
            const storedCurrency = localStorage.getItem('currency');
            if(storedCurrency && fetchedCurrencies.some(c => c.code === storedCurrency)) {
                 setCurrencyState(storedCurrency);
            } else {
                 setCurrencyState(fetchedDefaultCurrency);
            }

        } catch (error) {
            console.error("Failed to fetch currency/settings config:", error);
        } finally {
            setHasMounted(true);
        }
    };

    fetchData();
  }, []);

  const setCurrency = (newCurrency: string) => {
    if (hasMounted) {
      localStorage.setItem('currency', newCurrency);
      setCurrencyState(newCurrency);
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
