
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Currency, SiteSettings, LocalizationConfig } from '@/lib/definitions';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { useLocation } from '@/hooks/useLocation';
import { getCurrencyFromCountry } from '@/lib/location-defaults';


type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  getFormattedPrice: (priceValue: number | undefined | null) => { price: string | null; hasPrice: boolean };
  currencies: Currency[];
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<string>('usd');
  const [defaultCurrency, setDefaultCurrency] = useState('usd');
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [hasMounted, setHasMounted] = useState(false);
  const location = useLocation();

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

  useEffect(() => {
    if (location && !localStorage.getItem('currency_manual_select')) {
      const locationCurrency = getCurrencyFromCountry(location.countryCode);
      if (locationCurrency && currencies.some(c => c.code.toLowerCase() === locationCurrency.toLowerCase())) {
        setCurrencyState(locationCurrency);
      }
    }
  }, [location, currencies]);

  const setCurrency = (newCurrency: string) => {
    if (hasMounted) {
      localStorage.setItem('currency', newCurrency);
      localStorage.setItem('currency_manual_select', 'true'); // User manually selected
      setCurrencyState(newCurrency);
    }
  };

  const getFormattedPrice = useCallback((basePrice: number | undefined | null) => {
    if (basePrice === null || basePrice === undefined || basePrice <= 0) {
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
