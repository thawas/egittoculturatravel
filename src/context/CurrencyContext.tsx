

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Currency, SiteSettings, LocalizationConfig } from '@/lib/definitions';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';


type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  getFormattedPrice: (priceValue: number | undefined | null, baseCurrency?: string) => { price: string | null; hasPrice: boolean };
  currencies: Currency[];
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<string>('usd'); // Fallback default
  const [defaultCurrency, setDefaultCurrency] = useState('usd');
  const [allCurrencies, setAllCurrencies] = useState<Currency[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const localizationDoc = getDoc(doc(firestore, "localization/site"));
            const settingsDoc = getDoc(doc(firestore, "settings/site"));

            const [localizationSnap, settingsSnap] = await Promise.all([localizationDoc, settingsDoc]);

            const fetchedCurrencies = (localizationSnap.exists() ? (localizationSnap.data() as LocalizationConfig).currencies : []) || [];
            const fetchedDefaultCurrency = (settingsSnap.exists() ? (settingsSnap.data() as SiteSettings).defaultCurrency : 'usd') || 'usd';
            
            const publishedCurrencies = fetchedCurrencies.filter(c => c.published ?? true);
            setAllCurrencies(publishedCurrencies);
            setDefaultCurrency(fetchedDefaultCurrency);
            
            // Only set currency state after fetching defaults
            const storedCurrency = localStorage.getItem('currency');
            const manualSelect = localStorage.getItem('currency_manual_select') === 'true';

            if(storedCurrency && publishedCurrencies.some(c => c.code === storedCurrency) && manualSelect) {
                 setCurrencyState(storedCurrency);
            } else {
                 setCurrencyState(fetchedDefaultCurrency);
            }

        } catch (error) {
            console.error("Failed to fetch currency/settings config:", error);
            // Fallback to initial 'usd' if there's an error
        } finally {
            setHasMounted(true);
        }
    };

    fetchData();
  }, []);

  const setCurrency = (newCurrency: string) => {
    if (hasMounted) {
      localStorage.setItem('currency', newCurrency);
      localStorage.setItem('currency_manual_select', 'true'); // User manually selected
      setCurrencyState(newCurrency);
    }
  };

  const getFormattedPrice = useCallback((price: number | undefined | null, baseCurrencyCode?: string) => {
    if (price === null || price === undefined || price <= 0) {
        return { price: null, hasPrice: false };
    }
    
    // Use defaultCurrency as a stable fallback during initial client render before useEffect runs
    const userSelectedCurrencyCode = hasMounted ? currency : defaultCurrency;
    const tourBaseCurrencyCode = (baseCurrencyCode || defaultCurrency).toLowerCase();

    // Find the currency objects
    const siteBaseCurrencyInfo = allCurrencies.find(c => c.code.toLowerCase() === defaultCurrency.toLowerCase());
    const tourBaseCurrencyInfo = allCurrencies.find(c => c.code.toLowerCase() === tourBaseCurrencyCode);
    const userSelectedCurrencyInfo = allCurrencies.find(c => c.code.toLowerCase() === userSelectedCurrencyCode.toLowerCase());
    
    if (!siteBaseCurrencyInfo && allCurrencies.length > 0) {
        console.error("Site base currency info not found in the available currencies list.");
        return { price: null, hasPrice: false };
    }
    
    // Convert the tour's price to the site's base currency first.
    let priceInSiteBase = price;
    if (tourBaseCurrencyInfo && tourBaseCurrencyInfo.rate !== 0) {
        priceInSiteBase = price / tourBaseCurrencyInfo.rate;
    }

    // Now convert from the site's base currency to the user's selected currency.
    let finalPrice = priceInSiteBase;
    if (userSelectedCurrencyInfo) {
        finalPrice = priceInSiteBase * userSelectedCurrencyInfo.rate;
    }
    
    try {
        return {
            price: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: userSelectedCurrencyCode.toUpperCase(),
            }).format(finalPrice),
            hasPrice: true,
        };
    } catch (e) {
        // Fallback for invalid currency code during initial render
        return { price: `${finalPrice.toFixed(2)} ${userSelectedCurrencyCode.toUpperCase()}`, hasPrice: true };
    }
}, [currency, allCurrencies, defaultCurrency, hasMounted]);
  
  const value = {
    currency: hasMounted ? currency : defaultCurrency,
    setCurrency,
    currencies: allCurrencies,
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
